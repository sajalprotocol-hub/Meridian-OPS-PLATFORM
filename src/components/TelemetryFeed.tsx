import { Check, Info } from 'lucide-react';
import { timeAgo } from '../services/mockData';
import type { TelemetryEvent } from '../services/types';

const SEVERITY_BAR: Record<TelemetryEvent['severity'], string> = {
  healthy: 'bg-emerald',
  at_risk: 'bg-amber',
  critical: 'bg-crimson',
  info: 'bg-slate-500',
};

interface TelemetryFeedProps {
  events: TelemetryEvent[];
  onAcknowledge: (id: string) => void;
  onSelect: (event: TelemetryEvent) => void;
}

export default function TelemetryFeed({ events, onAcknowledge, onSelect }: TelemetryFeedProps) {
  return (
    <section className="glass glass-hover flex flex-col p-5 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">Live Telemetry</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-faint">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute h-full w-full animate-pulse-dot rounded-full bg-emerald" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-emerald" />
            </span>
            streaming · {events.length} events
          </p>
        </div>
      </div>

      <div className="scrollbar-thin mt-4 flex-1 space-y-2 overflow-y-auto pr-1" style={{ maxHeight: 480 }}>
        {events.map((e, i) => (
          <article
            key={e.id}
            onClick={() => e.workflowId && onSelect(e)}
            className={`group relative overflow-hidden rounded-lg border border-hairline bg-surface/40 p-3 pl-4 transition-all duration-200 animate-fade-up ${
              e.workflowId ? 'cursor-pointer hover:border-slate-400/30 hover:bg-surface/70' : ''
            } ${e.acknowledged ? 'opacity-45' : ''}`}
            style={{ animationDelay: `${Math.min(i * 40, 320)}ms`, borderLeft: 'none' }}
          >
            <span className={`absolute inset-y-0 left-0 w-1 rounded-full ${SEVERITY_BAR[e.severity]}`} />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="num truncate text-[10px] uppercase tracking-wider text-ink-faint">{e.source}</span>
                  {e.severity === 'info' && <Info className="h-3 w-3 shrink-0 text-slate-500" />}
                </div>
                <p className="mt-1 truncate text-xs text-ink">{e.message}</p>
                <p className="num mt-1 truncate text-[9px] text-ink-faint/70">
                  trace {e.traceId}
                  {e.workflowId ? ` · ${e.workflowId}` : ''} · {timeAgo(e.timestamp)}
                </p>
              </div>
              {!e.acknowledged && e.severity !== 'info' && (
                <button
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onAcknowledge(e.id);
                  }}
                  className="flex shrink-0 items-center gap-1 rounded-md border border-hairline px-2 py-1 text-[10px] font-medium text-ink-muted transition-all duration-150 hover:border-emerald/40 hover:bg-emerald/10 hover:text-emerald active:scale-95"
                >
                  <Check className="h-3 w-3" /> Ack
                </button>
              )}
              {e.acknowledged && (
                <span className="shrink-0 rounded-md bg-emerald/10 px-2 py-1 text-[10px] font-medium text-emerald">
                  Acked
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
