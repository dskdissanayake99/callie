'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CallieDataService } from '@/lib/data-service';
import { createInitialDemoAgents } from '@/lib/demo-data';
import { computeLeaderboardState } from '@/lib/ranking';
import type { ConnectionMode, DataSnapshot, RankedAgent, DashboardKpis } from '@/lib/types';
import DashboardHeader from './DashboardHeader';
import KpiGrid from './KpiGrid';
import LeaderboardGrid from './LeaderboardGrid';
import StaleBanner from './StaleBanner';
import StatusLegend from './StatusLegend';

declare global {
  interface Window {
    CallieApp?: {
      refreshNow: () => Promise<void>;
      simulateDisconnect: (flag?: boolean) => void;
    };
  }
}

interface DashboardViewState {
  mode: ConnectionMode;
  isStale: boolean;
  lastSuccessAt: Date | null;
  errorMessage: string | null;
  rankedAgents: RankedAgent[];
  kpis: DashboardKpis;
  tickSeq: number;
}

function formatTime(date: Date | null): string {
  if (!date) return '--:--:--';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString([], {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function CallieDashboard() {
  const previousRankRef = useRef<Map<string, number>>(new Map());
  const previousCallRef = useRef<Map<string, number>>(new Map());
  const dataServiceRef = useRef<CallieDataService | null>(null);

  const initialComputation = useMemo(() => {
    const initialAgents = createInitialDemoAgents();
    return computeLeaderboardState(initialAgents);
  }, []);

  const [viewState, setViewState] = useState<DashboardViewState>(() => ({
    mode: 'demo',
    isStale: false,
    lastSuccessAt: null,
    errorMessage: null,
    rankedAgents: initialComputation.rankedAgents,
    kpis: initialComputation.kpis,
    tickSeq: 0,
  }));

  const [nowText, setNowText] = useState<{ date: string; clock: string }>({
    date: '—',
    clock: '--:--:--',
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live header clock (1s)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowText({
        date: formatDate(now),
        clock: formatTime(now),
      });
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Live data service (5s polling)
  useEffect(() => {
    const service = new CallieDataService({
      onUpdate: (snapshot: DataSnapshot) => {
        const computed = computeLeaderboardState(
          snapshot.agents,
          previousRankRef.current,
          previousCallRef.current
        );
        previousRankRef.current = computed.nextRankMap;
        previousCallRef.current = computed.nextCallMap;

        setViewState((prev) => ({
          mode: snapshot.mode,
          isStale: snapshot.isStale,
          lastSuccessAt: snapshot.lastSuccessAt,
          errorMessage: snapshot.errorMessage,
          rankedAgents: computed.rankedAgents,
          kpis: computed.kpis,
          tickSeq: prev.tickSeq + 1,
        }));
      },
    });

    dataServiceRef.current = service;
    service.start();

    window.CallieApp = {
      refreshNow: () => service.refresh(),
      simulateDisconnect: (flag = true) => service.setSimulatedFailure(flag),
    };

    return () => {
      service.stop();
      delete window.CallieApp;
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === 'f' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        void toggleFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [toggleFullscreen]);

  const handleRetry = useCallback(() => {
    dataServiceRef.current?.setSimulatedFailure(false);
  }, []);

  const lastRefreshText = formatTime(viewState.lastSuccessAt);

  return (
    <div className="app-shell">
      <DashboardHeader
        dateText={nowText.date}
        clockText={nowText.clock}
        mode={viewState.mode}
        isStale={viewState.isStale}
        lastRefreshText={lastRefreshText}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      <main className="dashboard-main">
        <StaleBanner
          visible={viewState.isStale || viewState.mode === 'stale'}
          errorMessage={viewState.errorMessage}
          lastRefreshText={lastRefreshText}
          onRetry={handleRetry}
        />

        <KpiGrid kpis={viewState.kpis} />

        <StatusLegend />

        <LeaderboardGrid agents={viewState.rankedAgents} tickSeq={viewState.tickSeq} />
      </main>
    </div>
  );
}
