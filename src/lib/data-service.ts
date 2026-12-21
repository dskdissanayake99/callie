import {
  LIVE_ENDPOINT,
  REFRESH_INTERVAL_MS,
  REQUEST_TIMEOUT_MS,
  normalizeStatus,
} from './constants';
import { advanceDemoAgents, createInitialDemoAgents } from './demo-data';
import type { AgentRecord, DataSnapshot } from './types';

interface DataServiceOptions {
  endpoint?: string;
  refreshIntervalMs?: number;
  timeoutMs?: number;
  allowDemoFallback?: boolean;
  onUpdate: (snapshot: DataSnapshot) => void;
}

interface RawLiveResponse {
  timestamp?: string;
  agents: Array<{
    agentId?: string | number | null;
    name?: string | null;
    callCount?: number | string | null;
    status?: string | null;
    loggedIn?: boolean;
  }>;
}

export class CallieDataService {
  private endpoint: string;
  private refreshIntervalMs: number;
  private timeoutMs: number;
  private allowDemoFallback: boolean;
  private onUpdate: (snapshot: DataSnapshot) => void;

  private timerId: number | null = null;
  private isFetching = false;
  private hasEverConnectedLive = false;
  private forceDemoMode = false;
  private simulatedFailure = false;

  private lastValidAgents: AgentRecord[] | null = null;
  private lastSuccessAt: Date | null = null;
  private demoAgents: AgentRecord[] | null = null;

  constructor({
    endpoint = LIVE_ENDPOINT,
    refreshIntervalMs = REFRESH_INTERVAL_MS,
    timeoutMs = REQUEST_TIMEOUT_MS,
    allowDemoFallback = true,
    onUpdate,
  }: DataServiceOptions) {
    this.endpoint = endpoint;
    this.refreshIntervalMs = refreshIntervalMs;
    this.timeoutMs = timeoutMs;
    this.allowDemoFallback = allowDemoFallback;
    this.onUpdate = onUpdate;

    if (typeof window !== 'undefined') {
      this.forceDemoMode = new URLSearchParams(window.location.search).get('mode') === 'demo';
    }
  }

  start(): void {
    this.stop();
    void this.refresh();
    this.timerId = window.setInterval(() => {
      void this.refresh();
    }, this.refreshIntervalMs);
  }

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  setSimulatedFailure(enabled: boolean): void {
    this.simulatedFailure = Boolean(enabled);
    void this.refresh();
  }

  async refresh(): Promise<void> {
    if (this.isFetching) return;
    this.isFetching = true;

    try {
      if (this.forceDemoMode && !this.hasEverConnectedLive) {
        this.emitDemoTick();
        return;
      }

      if (this.simulatedFailure) {
        throw new Error('Simulated connection interruption');
      }

      const liveData = await this.fetchLiveEndpoint();
      const normalizedAgents = this.normalizeAgents(liveData.agents);

      this.hasEverConnectedLive = true;
      this.lastValidAgents = normalizedAgents;
      this.lastSuccessAt = liveData.timestamp ? new Date(liveData.timestamp) : new Date();

      this.onUpdate({
        mode: 'live',
        isStale: false,
        agents: normalizedAgents,
        lastSuccessAt: this.lastSuccessAt,
        errorMessage: null,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach /api/live';

      if (this.hasEverConnectedLive && this.lastValidAgents) {
        this.onUpdate({
          mode: 'stale',
          isStale: true,
          agents: this.lastValidAgents,
          lastSuccessAt: this.lastSuccessAt,
          errorMessage: message,
        });
      } else if (this.allowDemoFallback) {
        if (this.simulatedFailure && this.lastValidAgents) {
          this.onUpdate({
            mode: 'stale',
            isStale: true,
            agents: this.lastValidAgents,
            lastSuccessAt: this.lastSuccessAt,
            errorMessage: message,
          });
        } else {
          this.emitDemoTick();
        }
      } else {
        this.onUpdate({
          mode: 'stale',
          isStale: true,
          agents: this.lastValidAgents ?? [],
          lastSuccessAt: this.lastSuccessAt,
          errorMessage: message,
        });
      }
    } finally {
      this.isFetching = false;
    }
  }

  private emitDemoTick(): void {
    if (!this.demoAgents) {
      this.demoAgents = createInitialDemoAgents();
    } else {
      this.demoAgents = advanceDemoAgents(this.demoAgents);
    }

    const now = new Date();
    this.lastValidAgents = this.demoAgents;
    this.lastSuccessAt = now;

    this.onUpdate({
      mode: 'demo',
      isStale: false,
      agents: this.demoAgents,
      lastSuccessAt: now,
      errorMessage: null,
    });
  }

  private async fetchLiveEndpoint(): Promise<RawLiveResponse> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await window.fetch(this.endpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`/api/live responded with HTTP ${response.status}`);
      }

      const payload = (await response.json()) as RawLiveResponse;
      if (!payload || !Array.isArray(payload.agents)) {
        throw new Error('Invalid /api/live payload: missing agents array');
      }

      return payload;
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error(`Request to ${this.endpoint} timed out`);
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  private normalizeAgents(rawAgents: RawLiveResponse['agents']): AgentRecord[] {
    const byId = new Map<string, AgentRecord>();

    for (const item of rawAgents) {
      if (!item || item.agentId === undefined || item.agentId === null) {
        continue;
      }
      const agentId = String(item.agentId).trim();
      if (!agentId) continue;

      byId.set(agentId, {
        agentId,
        name: String(item.name ?? 'Unnamed Agent').trim() || 'Unnamed Agent',
        callCount: Math.max(0, Number(item.callCount) || 0),
        status: normalizeStatus(item.status),
        loggedIn: typeof item.loggedIn === 'boolean' ? item.loggedIn : undefined,
      });
    }

    return Array.from(byId.values());
  }
}
