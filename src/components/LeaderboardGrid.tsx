'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RankedAgent } from '@/lib/types';
import AgentCard from './AgentCard';

const FLIP_DURATION_MS = 720;
const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FIELD_PAGE_SIZE = 20;
const AUTO_SLIDE_INTERVAL_MS = 8000;

interface LeaderboardGridProps {
  agents: RankedAgent[];
  tickSeq: number;
}

export default function LeaderboardGrid({ agents, tickSeq }: LeaderboardGridProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const prevPageRef = useRef<number>(0);

  const [pageIndex, setPageIndex] = useState(0);
  const [autoSlide, setAutoSlide] = useState(true);

  const topTenAgents = agents.slice(0, 10);
  const allFieldAgents = agents.slice(10);
  const totalPages = Math.max(1, Math.ceil(allFieldAgents.length / FIELD_PAGE_SIZE));
  const safePageIndex = pageIndex % totalPages;

  const pageStart = safePageIndex * FIELD_PAGE_SIZE;
  const visibleFieldAgents = allFieldAgents.slice(pageStart, pageStart + FIELD_PAGE_SIZE);
  const rangeStartRank = 11 + pageStart;
  const rangeEndRank = rangeStartRank + Math.max(0, visibleFieldAgents.length - 1);

  // Auto-slide between Live Field pages while keeping Top 10 pinned on the right
  useEffect(() => {
    if (!autoSlide || totalPages <= 1) return;

    const timer = window.setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [autoSlide, totalPages, pageIndex]);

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
    const container = containerRef.current;
    if (!container) return;

    const pageChanged = prevPageRef.current !== safePageIndex;
    prevPageRef.current = safePageIndex;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prevRects = prevRectsRef.current;
    const nextRects = new Map<string, DOMRect>();
    const movedCards: HTMLElement[] = [];

    const visibleAgents = [...topTenAgents, ...visibleFieldAgents];
    const topTenIds = new Set(topTenAgents.map((a) => a.agentId));

    for (const agent of visibleAgents) {
      const card = cardRefs.current.get(agent.agentId);
      if (!card || !card.isConnected) continue;

      card.classList.remove('agent-card--moving-up', 'agent-card--moving-down');
      const nextRect = card.getBoundingClientRect();
      nextRects.set(agent.agentId, nextRect);

      if (prefersReducedMotion) continue;
      // On page flip, let the CSS slide transition handle the Live Field cleanly
      if (pageChanged && !topTenIds.has(agent.agentId)) continue;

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

    void container.offsetHeight;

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
  }, [agents, tickSeq, safePageIndex, topTenAgents, visibleFieldAgents]);

  return (
    <section
      ref={containerRef}
      className="leaderboard-section"
      aria-label="Live Agent Performance Leaderboard"
    >
      <div className="leaderboard-split">
        {/* Left Column: Auto-Sliding 2x10 Live Field Pages (#11-#30, #31-#50) */}
        <div className="board-panel board-panel--field">
          <div className="board-panel__header">
            <div className="board-panel__title-group">
              <span className="board-panel__title">
                Live Field · Ranks #{rangeStartRank}–#{rangeEndRank}
              </span>
              <span className="board-panel__badge">
                Page {safePageIndex + 1}/{totalPages}
              </span>
            </div>

            {totalPages > 1 && (
              <div className="page-controls" aria-label="Live Field page controls">
                <div className="page-pills" role="tablist" aria-label="Field pages">
                  {Array.from({ length: totalPages }, (_, idx) => {
                    const start = 11 + idx * FIELD_PAGE_SIZE;
                    const end = Math.min(agents.length, start + FIELD_PAGE_SIZE - 1);
                    const isActive = idx === safePageIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`page-pill${isActive ? ' page-pill--active' : ''}`}
                        onClick={() => setPageIndex(idx)}
                      >
                        #{start}–#{end}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className={`auto-slide-btn${autoSlide ? ' auto-slide-btn--active' : ''}`}
                  onClick={() => setAutoSlide((v) => !v)}
                  title={autoSlide ? 'Pause auto-slide' : 'Resume auto-slide'}
                >
                  <span className="auto-slide-btn__dot" aria-hidden="true" />
                  <span>{autoSlide ? 'Auto 8s' : 'Paused'}</span>
                </button>
              </div>
            )}
          </div>

          {totalPages > 1 && autoSlide && (
            <div className="auto-slide-track" aria-hidden="true">
              <div key={`progress-${safePageIndex}`} className="auto-slide-track__fill" />
            </div>
          )}

          <div
            key={`field-page-${safePageIndex}`}
            className="field-grid field-grid--slide"
            role="list"
            aria-label={`Agents ranked ${rangeStartRank} through ${rangeEndRank}`}
          >
            {visibleFieldAgents.map((agent) => (
              <AgentCard
                key={agent.agentId}
                agent={agent}
                tickSeq={tickSeq}
                variant="field"
                cardRef={setCardRef(agent.agentId)}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Top 10 Race Podium (#01 - #10, always pinned) */}
        <aside className="board-panel board-panel--top10" aria-label="Top 10 Agents">
          <div className="board-panel__header">
            <span className="board-panel__title board-panel__title--top10">
              Top 10 Leaders · Race Podium
            </span>
            <span className="board-panel__badge board-panel__badge--top10">Top 10</span>
          </div>
          <div className="top10-list" role="list" aria-label="Top 10 leaderboard">
            {topTenAgents.map((agent) => (
              <AgentCard
                key={agent.agentId}
                agent={agent}
                tickSeq={tickSeq}
                variant="top10"
                cardRef={setCardRef(agent.agentId)}
              />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
