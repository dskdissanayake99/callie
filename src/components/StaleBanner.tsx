'use client';

interface StaleBannerProps {
  visible: boolean;
  errorMessage: string | null;
  lastRefreshText: string;
  onRetry: () => void;
}

export default function StaleBanner({
  visible,
  errorMessage,
  lastRefreshText,
  onRetry,
}: StaleBannerProps) {
  if (!visible) return null;

  return (
    <div className="stale-banner" role="alert">
      <div className="stale-banner__content">
        <svg className="stale-banner__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span>
          Live refresh interrupted ({errorMessage || 'connection lost'}). Preserving last successful
          snapshot from {lastRefreshText}.
        </span>
      </div>
      <button type="button" className="stale-banner__retry" onClick={onRetry}>
        Retry Now
      </button>
    </div>
  );
}
