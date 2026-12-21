# Callie — Live Operations Dashboard (Next.js)

A modern, high-contrast real-time call centre performance wallboard built with **Next.js (App Router + TypeScript)** and designed to display **50 live agents simultaneously** on a **1920×1080 TV screen** without vertical scrolling, with responsive laptop, tablet, and mobile support.

---

## Features

- **Next.js App Router + TypeScript**: Clean modular React components, optimized `next/font/google` typography (`Inter` + `JetBrains Mono`), and built-in `/api/live` and `/api/health` route handlers.
- **Original Minimalist Branding**: Custom headset-inspired SVG logo (`CallieLogo`), dark navy theme, electric blue accents, and emerald green target indicators.
- **Live Wallboard Header**: Brand lockup, real-time date & 24-hour digital clock, explicit connection state (`Live · iHub Feed`, `Demo Mode · Simulated`, or `Stale · Reconnecting`), last successful refresh timestamp, and Full-Screen toggle button (shortcut: `F`).
- **6 Operational KPI Cards**:
  1. Total Agents
  2. Logged-In Agents
  3. Total Calls Handled
  4. 100+ Call Target Achieved
  5. Agents on Leave (Full & Short Leave)
  6. Night Shift Agents (with live Night Shift call totals)
- **50-Agent Race-Style 5×10 Leaderboard Grid**:
  - Fits all 50 agents on a single `1920×1080` screen with zero vertical scrolling.
  - Smooth React `useLayoutEffect` **FLIP** overtaking transitions when rising agents climb past others, with `+N` live call surge chips and a race-to-100 progress bar on each card.
  - Crossing `100` calls triggers an emerald milestone highlight and `✓ 100+` target badge while keeping the Shift/Attendance colour badge visibly separate.
  - Deterministic sorting: highest `callCount` first, using `agentId` as a stable tie-breaker.
- **Resilient Data Service (`/api/live`)**:
  - Polls `/api/live` every **5 seconds**.
  - Matches and deduplicates agents by unique `agentId`.
  - Preserves the last valid snapshot and displays a clear **Stale Data Warning** banner if a connection drops.
  - Never masks simulated demo data as live data.

---

## Project Structure

```text
Callie/
├── package.json
├── tsconfig.json
├── next.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx               # App Router root layout & Google Fonts
│   │   ├── page.tsx                 # Main dashboard page
│   │   ├── globals.css              # Design tokens, components & responsive 5x10 grid
│   │   └── api/
│   │       ├── health/route.ts      # Health check endpoint
│   │       └── live/route.ts        # Proxies Python iHub backend (503 when unconfigured)
│   ├── components/
│   │   ├── AgentCard.tsx            # Rank, movement, status pill, +N delta, 100+ badge & bar
│   │   ├── CallieDashboard.tsx      # Client orchestrator, clock, fullscreen & polling
│   │   ├── CallieLogo.tsx           # Minimalist headset SVG logo
│   │   ├── DashboardHeader.tsx      # Header telemetry & fullscreen button
│   │   ├── KpiGrid.tsx              # 6 operational KPI summary cards
│   │   ├── LeaderboardGrid.tsx      # React FLIP race-overtake grid controller
│   │   ├── StaleBanner.tsx          # Stale-data warning banner
│   │   └── StatusLegend.tsx         # 8-item colour & target legend
│   └── lib/
│       ├── constants.ts             # Status normalization map & thresholds
│       ├── data-service.ts          # /api/live polling, timeout & stale snapshot handler
│       ├── demo-data.ts             # 50 fictional demo agents & 5s race simulation
│       ├── ranking.ts               # Deterministic sorting, rank/call deltas & KPIs
│       └── types.ts                 # TypeScript domain interfaces
└── backend/
    ├── app.py                       # Python iHub Excel API server (port 8080)
    ├── ihub_connector.py            # Read-only iHub Excel workbook connector
    └── requirements.txt             # Optional Excel dependency (openpyxl)
```

---

## Quick Start (Phase 01 Demo)

```powershell
cd d:\PROJECTS\Callie
npm install
npm run dev
```

Open **`http://localhost:3000`** in Chrome or Edge.
- Without `IHUB_BACKEND_URL` configured, `/api/live` returns HTTP `503`, and the UI explicitly enters **Demo Mode · Simulated** with 50 fictional agents racing every 5 seconds.
- Press **`F`** or click **Full Screen** for TV wallboard mode.

For production build:
```powershell
npm run build
npm run start
```

### Testing Stale-Data Preservation in Browser

Open DevTools Console and run:
```js
window.CallieApp.simulateDisconnect(true);  // Triggers stale warning & preserves snapshot
window.CallieApp.simulateDisconnect(false); // Restores feed
```

---

## Phase 02: Connecting the Python iHub Excel Backend

`backend/ihub_connector.py` opens the Excel file in read-only mode from a temporary copy so the original iHub workbook is never modified or locked.

1. Start the Python iHub Excel API server on port `8080`:
   ```powershell
   pip install -r backend/requirements.txt
   $env:IHUB_EXCEL_PATH = "C:\path\to\ihub_report.xlsx"
   $env:IHUB_SHEET_NAME = "LiveAgents"
   python backend/app.py
   ```
2. Point Next.js `/api/live` to the Python backend (`IHUB_BACKEND_URL`):
   ```powershell
   $env:IHUB_BACKEND_URL = "http://127.0.0.1:8080/api/live"
   npm run dev
   ```
3. Once `/api/live` returns HTTP `200`, the header badge switches to **Live · iHub Feed**.
