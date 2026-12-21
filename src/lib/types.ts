export type CanonicalStatus =
  | 'day_4pm'
  | 'night_shift'
  | 'full_leave'
  | 'short_leave'
  | 'half_day'
  | 'not_logged_in'
  | 'missing';

export interface StatusMeta {
  label: string;
  badgeClass: string;
  isLoggedIn: boolean;
  isOnLeave: boolean;
  isNightShift: boolean;
  isDimmed: boolean;
}

export interface AgentRecord {
  agentId: string;
  name: string;
  callCount: number;
  status: string;
  loggedIn?: boolean;
}

export type RankMovement = 'up' | 'down' | 'same';

export interface RankedAgent extends AgentRecord {
  rank: number;
  movement: RankMovement;
  rankDelta: number;
  callDelta: number;
  callsIncreased: boolean;
  targetMet: boolean;
  justReachedTarget: boolean;
  statusMeta: StatusMeta;
}

export interface DashboardKpis {
  totalAgents: number;
  loggedInAgents: number;
  totalCalls: number;
  targetMetAgents: number;
  onLeaveAgents: number;
  nightShiftAgents: number;
  nightShiftCalls: number;
}

export type ConnectionMode = 'live' | 'demo' | 'stale';

export interface DataSnapshot {
  mode: ConnectionMode;
  isStale: boolean;
  agents: AgentRecord[];
  lastSuccessAt: Date | null;
  errorMessage: string | null;
}
