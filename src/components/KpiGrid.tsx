'use client';

import type { DashboardKpis } from '@/lib/types';

interface KpiGridProps {
  kpis: DashboardKpis;
}

export default function KpiGrid({ kpis }: KpiGridProps) {
  return (
    <section className="kpi-grid" aria-label="Operational Key Performance Indicators">
      <article className="kpi-card kpi-card--electric">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">Total Agents</span>
          <span className="kpi-card__sub">Rostered floor</span>
        </div>
        <span className="kpi-card__value">{kpis.totalAgents}</span>
      </article>

      <article className="kpi-card kpi-card--electric">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">Logged-In Agents</span>
          <span className="kpi-card__sub">Active on queue</span>
        </div>
        <span className="kpi-card__value">{kpis.loggedInAgents}</span>
      </article>

      <article className="kpi-card kpi-card--electric">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">Total Calls Handled</span>
          <span className="kpi-card__sub">Cumulative today</span>
        </div>
        <span className="kpi-card__value">{kpis.totalCalls.toLocaleString()}</span>
      </article>

      <article className="kpi-card kpi-card--emerald">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">100+ Call Target</span>
          <span className="kpi-card__sub">Agents achieving goal</span>
        </div>
        <span className="kpi-card__value">{kpis.targetMetAgents}</span>
      </article>

      <article className="kpi-card kpi-card--amber">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">Agents on Leave</span>
          <span className="kpi-card__sub">Full &amp; short leave</span>
        </div>
        <span className="kpi-card__value">{kpis.onLeaveAgents}</span>
      </article>

      <article className="kpi-card kpi-card--purple">
        <div className="kpi-card__meta">
          <span className="kpi-card__label">Night Shift Agents</span>
          <span className="kpi-card__sub">
            {kpis.nightShiftCalls.toLocaleString()} night calls
          </span>
        </div>
        <span className="kpi-card__value">{kpis.nightShiftAgents}</span>
      </article>
    </section>
  );
}
