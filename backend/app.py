"""
Callie — Lightweight Python Integration-Ready Server

Serves the static frontend and provides:
  - GET /api/live   -> Reads live snapshot from configured iHub Excel connector
                       (returns HTTP 503 when IHUB_EXCEL_PATH is unconfigured so
                        demo data is never misrepresented as live data).
  - GET /api/health -> Server & connector readiness check.

Run from workspace root:
  python backend/app.py
"""

from __future__ import annotations

import json
import os
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from ihub_connector import ConnectorNotConfiguredError, IHubExcelConnector

PROJECT_ROOT = Path(__file__).resolve().parent.parent
CONNECTOR = IHubExcelConnector()


class CallieRequestHandler(SimpleHTTPRequestHandler):
    """Serves Callie frontend assets and JSON API endpoints."""

    def do_GET(self) -> None:
        parsed = urlparse(self.path)

        if parsed.path == "/api/live":
            self._handle_api_live()
            return

        if parsed.path == "/api/health":
            self._send_json(
                HTTPStatus.OK,
                {
                    "status": "ok",
                    "excelConfigured": CONNECTOR.is_configured(),
                },
            )
            return

        super().do_GET()

    def _handle_api_live(self) -> None:
        try:
            snapshot = CONNECTOR.read_live_snapshot()
            self._send_json(HTTPStatus.OK, snapshot)
        except ConnectorNotConfiguredError as exc:
            self._send_json(
                HTTPStatus.SERVICE_UNAVAILABLE,
                {
                    "error": "ihub_not_configured",
                    "message": str(exc),
                },
            )
        except Exception as exc:  # noqa: BLE001
            self._send_json(
                HTTPStatus.INTERNAL_SERVER_ERROR,
                {
                    "error": "ihub_read_failed",
                    "message": str(exc),
                },
            )

    def _send_json(self, status: HTTPStatus, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args) -> None:
        # Keep console output clean for wallboard service logs
        return


def main() -> None:
    host = os.getenv("CALLIE_HOST", "127.0.0.1")
    port = int(os.getenv("CALLIE_PORT", "8080"))

    handler = partial(CallieRequestHandler, directory=str(PROJECT_ROOT))
    server = ThreadingHTTPServer((host, port), handler)
    print(f"Callie dashboard running at http://{host}:{port}")
    print(
        "iHub Excel connector:",
        "CONFIGURED" if CONNECTOR.is_configured() else "UNCONFIGURED (frontend uses explicit Demo Mode)",
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Callie server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
