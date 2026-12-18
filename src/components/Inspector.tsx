import { useEffect } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileJson,
  ScrollText,
  X,
} from 'lucide-react';
import { formatMoney, formatSla, timeAgo } from '../services/mockData';
import type { InspectorData } from '../services/types';

const LEVEL_COLOR = {
  INFO: 'text-ink-muted',
  WARN: 'text-amber',
  ERROR: 'text-crimson',
} as const;

interface InspectorProps {
  data: InspectorData | null;
  onClose: () => void;
  onAcknowledge?: (workflowId: string) => void;
  onResolve: (workflowId: string) => void;
  onEscalate: (workflowId: string) => void;
}

export default function Inspector({ data, onClose, onAcknowledge, onResolve, onEscalate }: InspectorProps) {
  useEffect(() => {
    if (!data) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [data, onClose]);

  if (!data) return null;
  const { workflow, logs, timeline, error } = data;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="scrim-enter absolute inset-0 bg-obsidian-950/60 backdrop-blur-sm" onClick={onClose} />
      <aside
        className="drawer-enter scrollbar-thin absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-hairline bg-obsidian-900/95 shadow-2xl shadow-black/60"
        style={{ backdropFilter: 'blur(24px)' }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-hairline p-5">
          <div className="min-w-0">
            <p className="num text-[10px] uppercase tracking-widest text-ink-faint">
              {workflow.id} · {workflow.region}
            </p>
            <h3 className="font-display mt-1 truncate text-lg font-semibold tracking-tight text-ink">
              {workflow.workflow}
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              {workflow.client} — owned by {workflow.owner}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg border border-hairline p-1.5 text-ink-faint transition-colors hover:bg-white/5 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto p-5">
          {/* Snapshot metrics */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'SLA', value: formatSla(workflow.slaSecondsRemaining) },
              { label: 'Value', value: formatMoney(workflow.contractValue, true) },
              { label: 'Started', value: timeAgo(workflow.startedAt) },
            ].map((m) => (
              <div key={m.label} className="rounded-lg border border-hairline bg-surface/50 p-3">
                <p className="text-[9px] uppercase tracking-widest text-ink-faint">{m.label}</p>
                <p className="num mt-1 truncate text-sm font-medium text-ink">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Timeline */}
          <section>
            <h4 className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">Execution Timeline</h4>
            <ol className="relative space-y-4 border-l border-hairline pl-5">
              {timeline.map((t) => (
                <li key={t.label} className="relative">
                  <span
                    className={`absolute -left-[26px] top-0.5 grid h-4 w-4 place-items-center rounded-full ring-2 ring-obsidian-900 ${
                      t.state === 'done'
                        ? 'bg-emerald/20 text-emerald'
                        : t.state === 'active'
                          ? 'bg-accent/20 text-accent-soft'
                          : 'bg-white/5 text-ink-faint'
                    }`}
                  >
                    {t.state === 'done' ? (
                      <CheckCircle2 className="h-2.5 w-2.5" />
                    ) : t.state === 'active' ? (
                      <Clock className="h-2.5 w-2.5" />
                    ) : (
                      <span className="h-1 w-1 rounded-full bg-current" />
                    )}
                  </span>
                  <p className={`text-xs ${t.state === 'pending' ? 'text-ink-faint' : 'text-ink'}`}>{t.label}</p>
                  <p className="num text-[9px] text-ink-faint">{t.ts}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Logs */}
          <section>
            <h4 className="mb-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              <ScrollText className="h-3.5 w-3.5" /> Execution Logs
            </h4>
            <div className="scrollbar-thin max-h-56 space-y-1 overflow-y-auto rounded-lg border border-hairline bg-obsidian-950/70 p-3">
              {logs.map((l, i) => (
                <p key={i} className="num text-[10px] leading-relaxed">
                  <span className="text-ink-faint/70">{l.ts.slice(11, 19)}</span>{' '}
                  <span className={LEVEL_COLOR[l.level]}>{l.level.padEnd(5)}</span>{' '}
                  <span className="text-ink-muted">{l.message}</span>
                </p>
              ))}
            </div>
          </section>

          {/* RFC 7807 error payload */}
          {error && (
            <section>
              <h4 className="mb-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-crimson">
                <FileJson className="h-3.5 w-3.5" /> Problem Details (RFC 7807)
              </h4>
              <pre className="scrollbar-thin overflow-x-auto rounded-lg border border-crimson/20 bg-crimson/5 p-3 text-[10px] leading-relaxed text-ink-muted">
{JSON.stringify(error, null, 2)}
              </pre>
            </section>
          )}
        </div>

        {/* Footer actions */}
        <footer className="flex gap-2 border-t border-hairline p-4">
          {onAcknowledge && (
            <button
              onClick={() => onAcknowledge(workflow.id)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-hairline py-2.5 text-xs font-semibold text-ink-muted transition-all hover:border-accent/40 hover:text-accent"
            >
              <CheckCircle2 className="h-4 w-4" /> Acknowledge
            </button>
          )}
          <button
            onClick={() => onResolve(workflow.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald/15 py-2.5 text-xs font-semibold text-emerald ring-1 ring-emerald/30 transition-all duration-200 hover:bg-emerald/25 active:scale-[0.98]"
          >
            <CheckCircle2 className="h-4 w-4" /> Resolve Incident
          </button>
          <button
            onClick={() => onEscalate(workflow.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-crimson/15 py-2.5 text-xs font-semibold text-crimson ring-1 ring-crimson/30 transition-all duration-200 hover:bg-crimson/25 active:scale-[0.98]"
          >
            <AlertOctagon className="h-4 w-4" /> Escalate
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </footer>
      </aside>
    </div>
  );
}
