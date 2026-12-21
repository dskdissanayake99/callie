'use client';

import type { ConnectionMode } from '@/lib/types';
import CallieLogo from './CallieLogo';

interface DashboardHeaderProps {
  dateText: string;
  clockText: string;
  mode: ConnectionMode;
  isStale: boolean;
  lastRefreshText: string;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export default function DashboardHeader({
  dateText,
  clockText,
  mode,
  isStale,
  lastRefreshText,
  isFullscreen,
  onToggleFullscreen,
}: DashboardHeaderProps) {
  let pillClass = 'connection-pill connection-pill--demo';
  let statusText = 'Demo Mode · Simulated';

  if (isStale || mode === 'stale') {
    pillClass = 'connection-pill connection-pill--stale';
    statusText = 'Stale · Reconnecting';
  } else if (mode === 'live') {
    pillClass = 'connection-pill connection-pill--live';
    statusText = 'Live · iHub Feed';
  }

  return (
    <header className="dashboard-header">
      <div className="brand-lockup">
        <CallieLogo />
        <div className="brand-text">
          <h1 className="brand-name">Callie</h1>
          <span className="brand-tagline">Live Operations Dashboard</span>
        </div>
      </div>

      <div className="header-telemetry">
        <div className="clock-panel" aria-label="Current date and time">
          <span className="clock-date">{dateText}</span>
          <span className="clock-divider" aria-hidden="true" />
          <time className="clock-time">{clockText}</time>
        </div>

        <div className={pillClass} role="status" aria-live="polite">
          <span className="connection-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>

        <div className="refresh-meta" aria-label="Last successful data refresh">
          <span className="refresh-label">Last Refresh</span>
          <time className="refresh-time">{lastRefreshText}</time>
        </div>

        <button
          type="button"
          className="btn-icon"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit full-screen mode' : 'Enter full-screen mode'}
          title="Toggle full-screen mode (F)"
        >
          {isFullscreen ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          )}
          <span className="btn-icon__label">
            {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
          </span>
        </button>
      </div>
    </header>
  );
}
