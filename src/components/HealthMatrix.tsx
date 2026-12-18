import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { DepartmentHealth } from '../services/types';

function complianceColor(c: number) {
  if (c >= 97) return { bar: 'bg-emerald', text: 'text-emerald' };
  if (c >= 95) return { bar: 'bg-amber', text: 'text-amber' };
  return { bar: 'bg-crimson', text: 'text-crimson' };
}

interface HealthMatrixProps {
  data: DepartmentHealth[];
}

export default function HealthMatrix({ data }: HealthMatrixProps) {
  return (
    <section className="glass glass-hover flex flex-col p-5 lg:p-6">
      <div>
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">
          Pipeline &amp; Department Health
        </h2>
        <p className="mt-1 text-xs text-ink-muted">Segmented compliance &amp; live latency</p>
      </div>

      <div className="mt-6 flex-1 space-y-6">
        {data.map((d) => {
          const c = complianceColor(d.compliance);
          const up = d.latencyDeltaPct >= 0;
          return (
            <div key={d.department} className="group">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-ink">{d.department}</p>
                <p className={`num text-sm font-semibold ${c.text}`}>{d.compliance.toFixed(1)}%</p>
              </div>

              <div className="mt-2 flex h-2.5 gap-[3px] overflow-hidden rounded-full">
                {Array.from({ length: 24 }, (_, i) => {
                  const filled = i < Math.round((d.compliance / 100) * 24);
                  return (
                    <span
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-500 ${
                        filled ? c.bar : 'bg-white/5'
                      } ${filled ? 'opacity-90' : ''}`}
                      style={{ transitionDelay: `${i * 18}ms` }}
                    />
                  );
                })}
              </div>

              <div className="num mt-2 flex items-center justify-between text-[10px] text-ink-faint">
                <span>
                  {d.latencyMs}ms
                  <span className={`ml-1.5 inline-flex items-center ${up ? 'text-amber' : 'text-emerald'}`}>
                    {up ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
                    {Math.abs(d.latencyDeltaPct).toFixed(1)}%
                  </span>
                </span>
                <span>
                  {d.volume.toLocaleString()} ops
                  {d.openIncidents > 0 && (
                    <span className="ml-2 rounded bg-crimson/10 px-1.5 py-0.5 text-crimson">
                      {d.openIncidents} open
                    </span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2 border-t border-hairline pt-4 text-center">
        {[
          { label: 'Fleet P50', value: '128ms' },
          { label: 'Fleet P99', value: '612ms' },
          { label: 'Error rate', value: '0.14%' },
        ].map((s) => (
          <div key={s.label}>
            <p className="num text-sm font-medium text-ink">{s.value}</p>
            <p className="text-[9px] uppercase tracking-widest text-ink-faint">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
