import { useMemo, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '../services/mockData';
import type { DepartmentHealth, RevenueSeriesPoint } from '../services/types';

interface AnalyticsProps {
  revenue: RevenueSeriesPoint[];
  departments: DepartmentHealth[];
}

export default function Analytics({ revenue, departments }: AnalyticsProps) {
  const [metric, setMetric] = useState<'volume' | 'latency'>('volume');
  const departmentData = useMemo(
    () => departments.map((department) => ({
      name: department.department,
      volume: department.volume,
      latency: department.latencyMs,
      compliance: department.compliance,
    })),
    [departments]
  );
  const revenueTotal = revenue.reduce((sum, point) => sum + point.actual, 0);

  return (
    <div className="space-y-5">
      <div>
        <p className="num text-[10px] uppercase tracking-[0.18em] text-accent">Analytics</p>
        <h1 className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">Performance analysis</h1>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: 'Period output', value: formatMoney(revenueTotal), detail: `${revenue.length} reporting buckets` },
          { label: 'Average compliance', value: `${(departments.reduce((sum, item) => sum + item.compliance, 0) / Math.max(departments.length, 1)).toFixed(1)}%`, detail: 'Across all departments' },
          { label: 'P95 fleet latency', value: '612ms', detail: '2.8% below target' },
        ].map((card) => (
          <article key={card.label} className="glass p-5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">{card.label}</p>
            <p className="num mt-2 text-2xl font-semibold text-ink">{card.value}</p>
            <p className="mt-1 text-[11px] text-ink-muted">{card.detail}</p>
          </article>
        ))}
      </div>
      <section className="glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Department comparison</h2>
            <p className="mt-1 text-xs text-ink-faint">Volume and latency by operational segment.</p>
          </div>
          <div className="flex rounded-lg border border-hairline p-0.5">
            {(['volume', 'latency'] as const).map((option) => (
              <button key={option} onClick={() => setMetric(option)} className={`rounded-md px-3 py-1.5 text-xs capitalize ${metric === option ? 'bg-accent/15 text-ink ring-1 ring-accent/25' : 'text-ink-faint'}`}>
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentData}>
              <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(148,163,184,0.05)' }} />
              <Bar dataKey={metric} fill={metric === 'volume' ? '#F59E0B' : '#FB923C'} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
