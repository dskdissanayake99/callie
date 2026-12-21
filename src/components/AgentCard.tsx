'use client';

import { TARGET_CALL_COUNT } from '@/lib/constants';
import type { RankedAgent } from '@/lib/types';

interface AgentCardProps {
  agent: RankedAgent;
  tickSeq: number;
  variant?: 'top10' | 'field';
  cardRef: (el: HTMLElement | null) => void;
}

export default function AgentCard({
  agent,
  tickSeq,
  variant = 'field',
  cardRef,
}: AgentCardProps) {
  const progressPct = Math.min(100, Math.round((agent.callCount / TARGET_CALL_COUNT) * 100));

  const classes = ['agent-card'];
  classes.push(variant === 'top10' ? 'agent-card--top10' : 'agent-card--field');
  if (agent.rank <= 3) classes.push('agent-card--top3');
  if (agent.targetMet) classes.push('agent-card--target-met');
  if (agent.statusMeta.isDimmed) classes.push('agent-card--dimmed');
  if (agent.justReachedTarget) {
    classes.push('agent-card--milestone');
  } else if (agent.movement === 'up' || agent.callsIncreased) {
    classes.push('agent-card--pulse-up');
  }

  let moveClass = 'rank-move rank-move--same';
  let moveText = '—';
  let moveAria = 'Rank unchanged';
  if (agent.movement === 'up') {
    moveClass = 'rank-move rank-move--up';
    moveText = `▲${agent.rankDelta}`;
    moveAria = `Up ${agent.rankDelta} rank`;
  } else if (agent.movement === 'down') {
    moveClass = 'rank-move rank-move--down';
    moveText = `▼${agent.rankDelta}`;
    moveAria = `Down ${agent.rankDelta} rank`;
  }

  return (
    <article
      ref={cardRef}
      className={classes.join(' ')}
      role="listitem"
      data-agent-id={agent.agentId}
      data-tick={tickSeq}
    >
      <div className="agent-card__main">
        <div className="agent-card__top">
          <span className="agent-rank">#{String(agent.rank).padStart(2, '0')}</span>
          <span className={moveClass} aria-label={moveAria}>
            {moveText}
          </span>
          <h2 className="agent-name" title={`${agent.name} (${agent.agentId})`}>
            {agent.name}
          </h2>
        </div>
        <div className="agent-card__bottom">
          <span className={`status-badge ${agent.statusMeta.badgeClass}`}>
            <span className="status-badge__dot" aria-hidden="true" />
            <span>{agent.statusMeta.label}</span>
          </span>
          <span className="agent-id">{agent.agentId}</span>
        </div>
      </div>

      <div className="call-metrics">
        {agent.callDelta > 0 && (
          <span key={`delta-${tickSeq}`} className="call-delta">
            +{agent.callDelta}
          </span>
        )}
        <div className={`call-badge${agent.targetMet ? ' call-badge--target-met' : ''}`}>
          <span className="call-badge__count">{agent.callCount}</span>
          <span className="call-badge__label">{agent.targetMet ? '✓ 100+' : 'Calls'}</span>
        </div>
      </div>

      <div className="agent-card__progress" aria-hidden="true">
        <div className="agent-card__progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
    </article>
  );
}
