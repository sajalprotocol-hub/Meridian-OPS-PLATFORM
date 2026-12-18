import { AlertOctagon, CheckCircle2, Clock3, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { timeAgo } from '../services/mockData';
import type { IncidentRecord, WorkflowRecord } from '../services/types';

interface IncidentsProps {
  workflows: WorkflowRecord[];
  telemetryAcknowledgedIds: Set<string>;
  onSelect: (workflow: WorkflowRecord) => void;
  onAcknowledge: (workflowId: string) => void;
}

export default function Incidents({ workflows, telemetryAcknowledgedIds, onSelect, onAcknowledge }: IncidentsProps) {
  const [query, setQuery] = useState('');
  const incidents = useMemo<IncidentRecord[]>(() => workflows
    .filter((workflow) => workflow.status !== 'healthy')
    .map((workflow, index) => ({
      id: `INC-${String(5001 + index).padStart(5, '0')}`,
      title: workflow.status === 'critical' ? 'SLA breach detected' : 'SLA budget at risk',
      summary: `${workflow.workflow} for ${workflow.client}`,
      severity: workflow.status === 'critical' ? 'critical' : 'warning',
      status: telemetryAcknowledgedIds.has(workflow.id) ? 'acknowledged' : 'open',
      source: 'sla-monitor',
      workflowId: workflow.id,
      owner: workflow.owner,
      openedAt: workflow.startedAt,
      updatedAt: new Date(Date.now() - index * 6 * 60_000).toISOString(),
      traceId: `trace-${workflow.id.toLowerCase()}`,
    })), [workflows, telemetryAcknowledgedIds]);

  const visible = incidents.filter((incident) =>
    `${incident.title} ${incident.summary} ${incident.owner}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="num text-[10px] uppercase tracking-[0.18em] text-accent">Incident response</p>
          <h1 className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">Active incidents</h1>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search incidents..."
            className="h-9 w-full rounded-lg border border-hairline bg-surface/40 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent/40 focus:outline-none" />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="grid min-h-48 place-items-center rounded-xl border border-hairline bg-surface/30 text-sm text-ink-faint">
          <div className="text-center"><CheckCircle2 className="mx-auto mb-2 h-5 w-5 text-emerald" />No matching incidents</div>
        </div>
      ) : (
        <div className="grid gap-3">
          {visible.map((incident) => {
            const workflow = workflows.find((item) => item.id === incident.workflowId);
            if (!workflow) return null;
            return (
              <article key={incident.id} className="grid gap-4 rounded-xl border border-hairline bg-surface/40 p-4 transition-colors hover:border-accent/30 sm:grid-cols-[1fr_auto]">
                <button onClick={() => onSelect(workflow)} className="text-left">
                  <div className="flex items-center gap-2">
                    {incident.severity === 'critical'
                      ? <AlertOctagon className="h-4 w-4 text-crimson" />
                      : <Clock3 className="h-4 w-4 text-amber" />}
                    <span className="num text-[10px] text-ink-faint">{incident.id} · {incident.status.toUpperCase()}</span>
                  </div>
                  <h2 className="mt-2 font-display text-sm font-semibold text-ink">{incident.title}</h2>
                  <p className="mt-1 text-xs text-ink-muted">{incident.summary}</p>
                  <p className="num mt-2 text-[10px] text-ink-faint">{incident.owner} · opened {timeAgo(incident.openedAt)}</p>
                </button>
                {incident.status !== 'acknowledged' && (
                  <button onClick={() => onAcknowledge(workflow.id)}
                    className="h-fit rounded-lg border border-hairline px-3 py-2 text-xs font-medium text-ink-muted hover:border-accent/40 hover:text-accent">
                    Acknowledge
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
