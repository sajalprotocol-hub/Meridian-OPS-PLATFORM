import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowDownRight, ArrowUpRight, AlertTriangle, Gauge, Zap } from 'lucide-react';
import { formatMoney } from '../services/mockData';
import type { KpiSnapshot } from '../services/types';

interface KpiStripProps {
  kpi: KpiSnapshot;
}

function Delta({ pct }: { pct: number }) {
  const up = pct >= 0;
  return (
    <span
      className={`num inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
        up ? 'bg-emerald/10 text-emerald' : 'bg-crimson/10 text-crimson'
      }`}
    >
      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

export default function KpiStrip({ kpi }: KpiStripProps) {
  const mrrDelta = ((kpi.mrr - kpi.mrrPrev) / kpi.mrrPrev) * 100;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
      {/* Hero — MRR */}
      <article className="glass glass-hover relative overflow-hidden p-6 lg:col-span-6 lg:row-span-2 lg:p-7">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">Monthly Recurring Revenue</p>
              <p className="num mt-3 text-5xl font-semibold tracking-tight text-ink">
                {formatMoney(kpi.mrr)}
              </p>
            </div>
            <Delta pct={mrrDelta} />
          </div>

          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {kpi.varianceBreakdown.map((v) => (
              <span key={v.label} className="num text-[11px] text-ink-faint">
                {v.label}{' '}
                <span className={v.delta >= 0 ? 'text-emerald' : 'text-crimson'}>
                  {v.delta >= 0 ? '+' : ''}
                  {formatMoney(v.delta, true)}
                </span>
              </span>
            ))}
          </div>

          <div className="mt-5 h-24">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={kpi.mrrSpark.map((v, i) => ({ i, v }))} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="mrrFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FDBA74" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#FDBA74" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.3)', strokeDasharray: '4 4' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="glass rounded-lg px-3 py-2 text-xs">
                        <span className="num text-ink">{formatMoney(Number(payload[0].value) * 1000)}</span>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#FDBA74"
                  strokeWidth={2}
                  fill="url(#mrrFill)"
                  isAnimationActive={true}
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </article>

      {/* Compact modules — staggered weights */}
      <article className="glass glass-hover flex flex-col justify-between p-5 lg:col-span-3 lg:col-start-7">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <Zap className="h-3.5 w-3.5 text-accent-soft" /> Operational Throughput
          </p>
          <Delta pct={kpi.throughput.deltaPct} />
        </div>
        <div className="mt-4 flex items-end justify-between">
          <p className="num text-3xl font-semibold tracking-tight text-ink">
            {kpi.throughput.value.toLocaleString()}
            <span className="ml-1 text-xs font-normal text-ink-faint">{kpi.throughput.unit}</span>
          </p>
          <div className="flex h-8 items-end gap-1">
            {[38, 52, 44, 61, 55, 72, 66].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-sm bg-gradient-to-t from-accent/25 to-accent/70"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </article>

      <article className="glass glass-hover flex flex-col justify-between p-5 lg:col-span-3 lg:col-start-10 lg:row-start-1">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <Gauge className="h-3.5 w-3.5 text-emerald" /> SLA Compliance
          </p>
          <Delta pct={kpi.slaCompliance.deltaPct} />
        </div>
        <div className="mt-4">
          <p className="num text-3xl font-semibold tracking-tight text-emerald">{kpi.slaCompliance.value.toFixed(1)}%</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald/60 to-emerald transition-all duration-700"
              style={{ width: `${kpi.slaCompliance.value}%` }}
            />
          </div>
          <p className="num mt-2 text-[10px] text-ink-faint">target ≥ {kpi.slaCompliance.target}%</p>
        </div>
      </article>

      <article
        className={`glass glass-hover flex flex-col justify-between p-5 lg:col-span-3 lg:col-start-10 lg:row-start-2 ${
          kpi.criticalIncidents.count > 0 ? 'ring-1 ring-crimson/25' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <AlertTriangle className={`h-3.5 w-3.5 ${kpi.criticalIncidents.count > 0 ? 'text-crimson' : 'text-ink-faint'}`} />
            Critical Incidents
          </p>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className={`num text-3xl font-semibold tracking-tight ${kpi.criticalIncidents.count > 0 ? 'text-crimson' : 'text-ink'}`}>
              {kpi.criticalIncidents.count}
            </p>
            <p className="num mt-1 text-[10px] text-ink-faint">
              MTTR {kpi.criticalIncidents.mttrMinutes}m{' '}
              <span className={kpi.criticalIncidents.mttrDeltaPct <= 0 ? 'text-emerald' : 'text-amber'}>
                {kpi.criticalIncidents.mttrDeltaPct <= 0 ? '↓' : '↑'}
                {Math.abs(kpi.criticalIncidents.mttrDeltaPct).toFixed(0)}%
              </span>
            </p>
          </div>
          {kpi.criticalIncidents.count > 0 && (
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute h-full w-full animate-pulse-dot rounded-full bg-crimson" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-crimson/80" />
            </span>
          )}
        </div>
      </article>
    </section>
  );
}
