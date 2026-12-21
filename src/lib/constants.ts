import type { CanonicalStatus, StatusMeta } from './types';

export const REFRESH_INTERVAL_MS = 5000;
export const REQUEST_TIMEOUT_MS = 4000;
export const TARGET_CALL_COUNT = 100;
export const LIVE_ENDPOINT = '/api/live';

export const STATUS_KEYS: Record<string, CanonicalStatus> = {
  DAY_4PM: 'day_4pm',
  NIGHT_SHIFT: 'night_shift',
  FULL_LEAVE: 'full_leave',
  SHORT_LEAVE: 'short_leave',
  HALF_DAY: 'half_day',
  NOT_LOGGED_IN: 'not_logged_in',
  MISSING: 'missing',
};

export const STATUS_META: Record<CanonicalStatus, StatusMeta> = {
  day_4pm: {
    label: 'Day · 4 PM',
    badgeClass: 'status-badge--day-4pm',
    isLoggedIn: true,
    isOnLeave: false,
    isNightShift: false,
    isDimmed: false,
  },
  night_shift: {
    label: 'Night Shift',
    badgeClass: 'status-badge--night-shift',
    isLoggedIn: true,
    isOnLeave: false,
    isNightShift: true,
    isDimmed: false,
  },
  full_leave: {
    label: 'Full Leave',
    badgeClass: 'status-badge--full-leave',
    isLoggedIn: false,
    isOnLeave: true,
    isNightShift: false,
    isDimmed: true,
  },
  short_leave: {
    label: 'Short Leave',
    badgeClass: 'status-badge--short-leave',
    isLoggedIn: false,
    isOnLeave: true,
    isNightShift: false,
    isDimmed: false,
  },
  half_day: {
    label: 'Half Day',
    badgeClass: 'status-badge--half-day',
    isLoggedIn: true,
    isOnLeave: false,
    isNightShift: false,
    isDimmed: false,
  },
  not_logged_in: {
    label: 'Not Logged In',
    badgeClass: 'status-badge--not-logged-in',
    isLoggedIn: false,
    isOnLeave: false,
    isNightShift: false,
    isDimmed: true,
  },
  missing: {
    label: 'Unavailable',
    badgeClass: 'status-badge--missing',
    isLoggedIn: false,
    isOnLeave: false,
    isNightShift: false,
    isDimmed: true,
  },
};

const STATUS_ALIASES = new Map<string, CanonicalStatus>([
  ['day_4pm', 'day_4pm'],
  ['day shift (4 pm)', 'day_4pm'],
  ['day shift ending at 4 pm', 'day_4pm'],
  ['day 4pm', 'day_4pm'],
  ['day', 'day_4pm'],
  ['4pm', 'day_4pm'],

  ['night_shift', 'night_shift'],
  ['night shift', 'night_shift'],
  ['night', 'night_shift'],

  ['full_leave', 'full_leave'],
  ['full-day leave', 'full_leave'],
  ['full day leave', 'full_leave'],
  ['full leave', 'full_leave'],
  ['leave', 'full_leave'],

  ['short_leave', 'short_leave'],
  ['short leave', 'short_leave'],

  ['half_day', 'half_day'],
  ['half-day shift', 'half_day'],
  ['half day shift', 'half_day'],
  ['half day', 'half_day'],

  ['not_logged_in', 'not_logged_in'],
  ['not logged in', 'not_logged_in'],
  ['logged out', 'not_logged_in'],
  ['offline', 'not_logged_in'],

  ['missing', 'missing'],
  ['unavailable', 'missing'],
  ['unknown', 'missing'],
  ['', 'missing'],
]);

export function normalizeStatus(rawStatus: string | null | undefined): CanonicalStatus {
  if (rawStatus === null || rawStatus === undefined) {
    return 'missing';
  }
  const cleaned = String(rawStatus).trim().toLowerCase().replace(/\s+/g, ' ');
  return STATUS_ALIASES.get(cleaned) ?? 'missing';
}

export function getStatusMeta(status: string | null | undefined): StatusMeta {
  if (status && status in STATUS_META) {
    return STATUS_META[status as CanonicalStatus];
  }
  return STATUS_META[normalizeStatus(status)];
}
