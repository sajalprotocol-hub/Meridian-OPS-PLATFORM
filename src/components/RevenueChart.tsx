import { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Target } from 'lucide-react';
import { formatMoney } from '../services/mockData';
import type { RevenueSeriesPoint } from '../services/types';

interface RevenueChartProps {
  data: RevenueSeriesPoint[];
}

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

function GlassTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-4 py-3 text-xs shadow-xl shadow-black/40" style={{ backdropFilter: 'blur(16px)' }}>
      <p className="num mb-2 text-[10px] uppercase tracking-widest text-ink-faint">{label}</p>
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-ink-muted capitalize">{p.name}</span>
          <span className="num ml-auto pl-4 font-medium text-ink">
            {p.dataKey === 'fulfillment' ? Number(p.value).toLocaleString() : formatMoney(Number(p.value))}
          </span>
        </div>
      ))}
    </div>
  );
}

const SERIES = [
  { key: 'actual', label: 'Actual output', color: '#FDBA74' },
  { key: 'target', label: 'Target baseline', color: '#EAB308' },
  { key: 'fulfillment', label: 'Fulfillment volume', color: '#F59E0B' },
] as const;

export default function RevenueChart({ data }: RevenueChartProps) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < SERIES.length - 1) next.add(key);
      return next;
    });
  };

  const anomalyCount = useMemo(() => data.filter((d) => d.anomaly).length, [data]);

  return (
    <section className="glass glass-hover flex flex-col p-5 lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">
            Revenue &amp; Fulfillment Velocity
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Actual output vs. target baseline
            {anomalyCount > 0 && (
              <span className="num ml-2 rounded bg-amber/10 px-1.5 py-0.5 text-[10px] text-amber">
                {anomalyCount} anomal{anomalyCount === 1 ? 'y' : 'ies'} flagged
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SERIES.map((s) => (
            <button
              key={s.key}
              onClick={() => toggle(s.key)}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all duration-200 active:scale-95 ${
                hidden.has(s.key)
                  ? 'border-hairline text-ink-faint opacity-50'
                  : 'border-slate-500/30 text-ink-muted hover:border-slate-400/50 hover:text-ink'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-72 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -12 }}>
            <defs>
              <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDBA74" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#FDBA74" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
            <XAxis
              dataKey="bucket"
              tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#F59E0B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip content={<GlassTooltip />} cursor={{ fill: 'rgba(148,163,184,0.05)' }} />
            {!hidden.has('target') && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="target"
                name="Target baseline"
                stroke="#EAB308"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                fill="none"
                animationDuration={700}
              />
            )}
            {!hidden.has('actual') && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="actual"
                name="Actual output"
                stroke="#FDBA74"
                strokeWidth={2}
                fill="url(#actualFill)"
                animationDuration={900}
              />
            )}
            {!hidden.has('fulfillment') && (
              <Bar
                yAxisId="right"
                dataKey="fulfillment"
                name="Fulfillment volume"
                fill="rgba(245, 158, 11, 0.28)"
                radius={[3, 3, 0, 0]}
                barSize={10}
                animationDuration={700}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-hairline pt-4">
        <span className="flex items-center gap-1.5 text-[11px] text-ink-faint">
          <Activity className="h-3 w-3 text-accent-soft" /> <span className="num">P95 render 41ms</span>
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-ink-faint">
          <Target className="h-3 w-3 text-emerald" /> <span className="num">Baseline locked to fiscal plan</span>
        </span>
      </div>
    </section>
  );
}
