import { getStatusMeta, TARGET_CALL_COUNT } from './constants';
import type { AgentRecord, DashboardKpis, RankedAgent, RankMovement } from './types';

export interface LeaderboardComputation {
  rankedAgents: RankedAgent[];
  nextRankMap: Map<string, number>;
  nextCallMap: Map<string, number>;
  kpis: DashboardKpis;
}

/**
 * Ranks agents by callCount descending using Agent ID as a deterministic tie-breaker.
 * Tracks rank movement, live call delta, 100-call milestone crossings, and KPI totals.
 */
export function computeLeaderboardState(
  agents: AgentRecord[],
  previousRankMap: Map<string, number> = new Map(),
  previousCallMap: Map<string, number> = new Map()
): LeaderboardComputation {
  const sorted = [...agents].sort((a, b) => {
    const countDiff = (b.callCount ?? 0) - (a.callCount ?? 0);
    if (countDiff !== 0) {
      return countDiff;
    }
    return String(a.agentId).localeCompare(String(b.agentId), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });

  const nextRankMap = new Map<string, number>();
  const nextCallMap = new Map<string, number>();

  let loggedInAgents = 0;
  let totalCalls = 0;
  let targetMetAgents = 0;
  let onLeaveAgents = 0;
  let nightShiftAgents = 0;
  let nightShiftCalls = 0;

  const rankedAgents: RankedAgent[] = sorted.map((agent, index) => {
    const rank = index + 1;
    const callCount = Math.max(0, Number(agent.callCount) || 0);
    const statusMeta = getStatusMeta(agent.status);

    nextRankMap.set(agent.agentId, rank);
    nextCallMap.set(agent.agentId, callCount);

    const prevRank = previousRankMap.get(agent.agentId);
    let movement: RankMovement = 'same';
    let rankDelta = 0;

    if (typeof prevRank === 'number') {
      if (rank < prevRank) {
        movement = 'up';
        rankDelta = prevRank - rank;
      } else if (rank > prevRank) {
        movement = 'down';
        rankDelta = rank - prevRank;
      }
    }

    const prevCalls = previousCallMap.get(agent.agentId);
    const callDelta = typeof prevCalls === 'number' ? callCount - prevCalls : 0;
    const callsIncreased = callDelta > 0;
    const targetMet = callCount >= TARGET_CALL_COUNT;
    const justReachedTarget =
      typeof prevCalls === 'number' && prevCalls < TARGET_CALL_COUNT && targetMet;

    const isLoggedIn = typeof agent.loggedIn === 'boolean' ? agent.loggedIn : statusMeta.isLoggedIn;
    if (isLoggedIn) loggedInAgents += 1;
    if (statusMeta.isOnLeave) onLeaveAgents += 1;
    if (statusMeta.isNightShift) {
      nightShiftAgents += 1;
      nightShiftCalls += callCount;
    }
    if (targetMet) targetMetAgents += 1;
    totalCalls += callCount;

    return {
      ...agent,
      callCount,
      rank,
      movement,
      rankDelta,
      callDelta,
      callsIncreased,
      targetMet,
      justReachedTarget,
      statusMeta,
    };
  });

  return {
    rankedAgents,
    nextRankMap,
    nextCallMap,
    kpis: {
      totalAgents: rankedAgents.length,
      loggedInAgents,
      totalCalls,
      targetMetAgents,
      onLeaveAgents,
      nightShiftAgents,
      nightShiftCalls,
    },
  };
}
