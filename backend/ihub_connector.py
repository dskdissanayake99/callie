"""
Read-only iHub Excel Connector (Phase 02 Integration Interface).

Design principles:
- Never writes to or modifies the original iHub Excel workbook.
- Uses read-only access (and optional temp copy if locked by Excel on Windows).
- Normalizes agent records keyed by unique Agent ID for /api/live.
"""

from __future__ import annotations

import os
import shutil
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class ExcelMappingConfig:
    """Column and worksheet mapping for the iHub Excel workbook."""

    sheet_name: str = os.getenv("IHUB_SHEET_NAME", "LiveAgents")
    col_agent_id: str = os.getenv("IHUB_COL_AGENT_ID", "Agent ID")
    col_agent_name: str = os.getenv("IHUB_COL_AGENT_NAME", "Agent Name")
    col_call_count: str = os.getenv("IHUB_COL_CALL_COUNT", "Calls")
    col_status: str = os.getenv("IHUB_COL_STATUS", "Status")


class ConnectorNotConfiguredError(RuntimeError):
    """Raised when IHUB_EXCEL_PATH is not configured or does not exist."""


class IHubExcelConnector:
    """Read-only adapter for loading live agent KPIs from an iHub Excel workbook."""

    def __init__(
        self,
        workbook_path: str | Path | None = None,
        mapping: ExcelMappingConfig | None = None,
    ) -> None:
        raw_path = workbook_path or os.getenv("IHUB_EXCEL_PATH", "").strip()
        self.workbook_path = Path(raw_path) if raw_path else None
        self.mapping = mapping or ExcelMappingConfig()

    def is_configured(self) -> bool:
        return self.workbook_path is not None and self.workbook_path.is_file()

    def read_live_snapshot(self) -> dict[str, Any]:
        """
        Reads the workbook in read-only mode and returns the /api/live payload.
        Copies to a temporary snapshot first so open Excel locks on Windows never
        block or corrupt the source workbook.
        """
        if not self.is_configured():
            raise ConnectorNotConfiguredError(
                "IHUB_EXCEL_PATH is not configured or file was not found."
            )

        try:
            import openpyxl  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "openpyxl is required for Excel ingestion. Install via backend/requirements.txt."
            ) from exc

        assert self.workbook_path is not None
        with tempfile.TemporaryDirectory(prefix="callie_ihub_") as tmp_dir:
            snapshot_copy = Path(tmp_dir) / self.workbook_path.name
            shutil.copy2(self.workbook_path, snapshot_copy)

            wb = openpyxl.load_workbook(
                filename=snapshot_copy,
                read_only=True,
                data_only=True,
            )
            try:
                sheet = (
                    wb[self.mapping.sheet_name]
                    if self.mapping.sheet_name in wb.sheetnames
                    else wb.active
                )
                rows = sheet.iter_rows(values_only=True)
                header_row = next(rows, None)
                if not header_row:
                    return {
                        "source": "ihub_excel",
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                        "agents": [],
                    }

                headers = {
                    str(col).strip(): idx
                    for idx, col in enumerate(header_row)
                    if col is not None
                }

                idx_id = headers.get(self.mapping.col_agent_id)
                idx_name = headers.get(self.mapping.col_agent_name)
                idx_calls = headers.get(self.mapping.col_call_count)
                idx_status = headers.get(self.mapping.col_status)

                if idx_id is None or idx_name is None or idx_calls is None:
                    raise ValueError(
                        "Required columns missing from Excel sheet. "
                        f"Expected '{self.mapping.col_agent_id}', "
                        f"'{self.mapping.col_agent_name}', '{self.mapping.col_call_count}'."
                    )

                agents: list[dict[str, Any]] = []
                for row in rows:
                    raw_id = row[idx_id] if idx_id < len(row) else None
                    if raw_id is None or str(raw_id).strip() == "":
                        continue

                    raw_name = row[idx_name] if idx_name < len(row) else "Unnamed Agent"
                    raw_calls = row[idx_calls] if idx_calls < len(row) else 0
                    raw_status = (
                        row[idx_status]
                        if idx_status is not None and idx_status < len(row)
                        else None
                    )

                    try:
                        call_count = max(0, int(float(raw_calls or 0)))
                    except (TypeError, ValueError):
                        call_count = 0

                    agents.append(
                        {
                            "agentId": str(raw_id).strip(),
                            "name": str(raw_name or "Unnamed Agent").strip(),
                            "callCount": call_count,
                            "status": str(raw_status).strip() if raw_status is not None else None,
                        }
                    )

                return {
                    "source": "ihub_excel",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                    "agents": agents,
                }
            finally:
                wb.close()
