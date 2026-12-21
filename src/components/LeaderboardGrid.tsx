'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { RankedAgent } from '@/lib/types';
import AgentCard from './AgentCard';

const FLIP_DURATION_MS = 720;
const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface LeaderboardGridProps {
  agents: RankedAgent[];
  tickSeq: number;
}

export default function LeaderboardGrid({ agents, tickSeq }: LeaderboardGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());

  const setCardRef = useCallback(
    (agentId: string) => (el: HTMLElement | null) => {
      if (el) {
        cardRefs.current.set(agentId, el);
      } else {
        cardRefs.current.delete(agentId);
      }
    },
    []
  );

  // Recapture positions on window resize so FLIP stays accurate across layout shifts
  useEffect(() => {
    const syncRects = () => {
      const next = new Map<string, DOMRect>();
      for (const [id, el] of cardRefs.current.entries()) {
        if (el.isConnected) {
          next.set(id, el.getBoundingClientRect());
        }
      }
      prevRectsRef.current = next;
    };

    window.addEventListener('resize', syncRects);
    return () => window.removeEventListener('resize', syncRects);
  }, []);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prevRects = prevRectsRef.current;
    const nextRects = new Map<string, DOMRect>();
    const movedCards: HTMLElement[] = [];

    for (const agent of agents) {
      const card = cardRefs.current.get(agent.agentId);
      if (!card || !card.isConnected) continue;

      card.classList.remove('agent-card--moving-up', 'agent-card--moving-down');
      const nextRect = card.getBoundingClientRect();
      nextRects.set(agent.agentId, nextRect);

      if (prefersReducedMotion) continue;

      const prevRect = prevRects.get(agent.agentId);
      if (!prevRect) continue;

      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        card.style.transition = 'none';
        const scale = agent.movement === 'up' ? ' scale(1.025)' : '';
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0)${scale}`;
        if (agent.movement === 'up') {
          card.classList.add('agent-card--moving-up');
        } else if (agent.movement === 'down') {
          card.classList.add('agent-card--moving-down');
        }
        movedCards.push(card);
      }
    }

    prevRectsRef.current = nextRects;

    if (movedCards.length === 0) return;

    // Force single layout reflow before playing FLIP overtake transitions
    void grid.offsetHeight;

    const rafId = window.requestAnimationFrame(() => {
      for (const card of movedCards) {
        card.style.transition = `transform ${FLIP_DURATION_MS}ms ${FLIP_EASING}`;
        card.style.transform = 'translate3d(0, 0, 0) scale(1)';

        const cleanup = (event: TransitionEvent) => {
          if (event.propertyName === 'transform') {
            card.style.transition = '';
            card.style.transform = '';
            card.classList.remove('agent-card--moving-up', 'agent-card--moving-down');
            card.removeEventListener('transitionend', cleanup);
          }
        };
        card.addEventListener('transitionend', cleanup);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [agents, tickSeq]);

  return (
    <section className="leaderboard-section" aria-label="Live Agent Performance Leaderboard">
      <div ref={gridRef} className="leaderboard-grid" role="list">
        {agents.map((agent) => (
          <AgentCard
            key={agent.agentId}
            agent={agent}
            tickSeq={tickSeq}
            cardRef={setCardRef(agent.agentId)}
          />
        ))}
      </div>
    </section>
  );
}
