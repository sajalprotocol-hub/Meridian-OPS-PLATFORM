import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronRight, Search } from 'lucide-react';
import { formatMoney, formatSla } from '../services/mockData';
import type { SemanticStatus, WorkflowRecord } from '../services/types';

type Filter = 'all' | SemanticStatus;
type SortKey = 'id' | 'slaSecondsRemaining' | 'contractValue';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'healthy', label: 'Healthy' },
  { key: 'at_risk', label: 'At Risk' },
  { key: 'critical', label: 'Critical' },
];

const STATUS_STYLES: Record<SemanticStatus, { pill: string; dot: string }> = {
  healthy: { pill: 'bg-emerald/10 text-emerald ring-emerald/25', dot: 'bg-emerald' },
  at_risk: { pill: 'bg-amber/10 text-amber ring-amber/25', dot: 'bg-amber' },
  critical: { pill: 'bg-crimson/10 text-crimson ring-crimson/25', dot: 'bg-crimson' },
};

const LABELS: Record<SemanticStatus, string> = {
  healthy: 'Healthy',
  at_risk: 'At Risk',
  critical: 'Critical',
};

interface OpsTableProps {
  rows: WorkflowRecord[];
  onSelect: (row: WorkflowRecord) => void;
}

export default function OpsTable({ rows, onSelect }: OpsTableProps) {
  const [filter, setFilter] = useState<Filter>(() => {
    const saved = localStorage.getItem('meridian:table-filter');
    return saved === 'healthy' || saved === 'at_risk' || saved === 'critical' ? saved : 'all';
  });
  const [query, setQuery] = useState(() => localStorage.getItem('meridian:table-query') ?? '');
  const [sortKey, setSortKey] = useState<SortKey>(() => {
    const saved = localStorage.getItem('meridian:table-sort');
    return saved === 'id' || saved === 'contractValue' ? saved : 'slaSecondsRemaining';
  });
  const [asc, setAsc] = useState(() => localStorage.getItem('meridian:table-direction') !== 'desc');

  useEffect(() => {
    localStorage.setItem('meridian:table-filter', filter);
    localStorage.setItem('meridian:table-query', query);
    localStorage.setItem('meridian:table-sort', sortKey);
    localStorage.setItem('meridian:table-direction', asc ? 'asc' : 'desc');
  }, [filter, query, sortKey, asc]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      healthy: rows.filter((r) => r.status === 'healthy').length,
      at_risk: rows.filter((r) => r.status === 'at_risk').length,
      critical: rows.filter((r) => r.status === 'critical').length,
    }),
    [rows]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = rows.filter(
      (r) =>
        (filter === 'all' || r.status === filter) &&
        (!q ||
          r.workflow.toLowerCase().includes(q) ||
          r.client.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q))
    );
    out = [...out].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === 'string' ? String(av).localeCompare(String(bv)) : Number(av) - Number(bv);
      return asc ? cmp : -cmp;
    });
    return out;
  }, [rows, filter, query, sortKey, asc]);

  const header = (key: SortKey, label: string, extraClass = '') => (
    <th className={`px-4 py-3 text-left font-medium ${extraClass}`}>
      <button
        onClick={() => {
          if (sortKey === key) setAsc(!asc);
          else {
            setSortKey(key);
            setAsc(true);
          }
        }}
        className={`inline-flex items-center gap-1 transition-colors hover:text-ink ${
          sortKey === key ? 'text-ink' : ''
        }`}
      >
        {label}
        {sortKey === key && (asc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    </th>
  );

  return (
    <section className="glass glass-hover flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4 lg:px-6 lg:pt-5">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">Operations Queue</h2>
          <p className="num mt-0.5 text-[10px] text-ink-faint">{visible.length} of {rows.length} executions</p>
        </div>

        <div className="relative ml-auto w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter queue…"
            className="num h-9 w-full rounded-lg border border-hairline bg-obsidian-950/60 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/30"
          />
        </div>
      </div>

      <div className="flex gap-1 border-b border-hairline px-4 lg:px-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`relative -mb-px px-3 py-2.5 text-xs font-medium transition-colors ${
              filter === f.key ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
            }`}
          >
            {f.label}
            <span className="num ml-1.5 text-[10px]">{counts[f.key]}</span>
            {filter === f.key && (
              <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent" />
            )}
          </button>
        ))}
      </div>

      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[760px] text-xs">
          <thead>
            <tr className="border-b border-hairline text-[10px] uppercase tracking-widest text-ink-faint">
              {header('id', 'ID')}
              <th className="px-4 py-3 text-left font-medium">Workflow / Client</th>
              <th className="px-4 py-3 text-left font-medium">Owner</th>
              {header('slaSecondsRemaining', 'SLA Countdown', 'num')}
              <th className="px-4 py-3 text-left font-medium">Status</th>
              {header('contractValue', 'Contract Value', 'num')}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const st = STATUS_STYLES[r.status];
              return (
                <tr
                  key={r.id}
                  onClick={() => onSelect(r)}
                  className="cursor-pointer border-b border-hairline/50 transition-colors last:border-0 hover:bg-white/[0.035]"
                >
                  <td className="num px-4 py-3 text-ink-muted">{r.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{r.workflow}</p>
                    <p className="mt-0.5 text-[10px] text-ink-faint">{r.client}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{r.owner}</td>
                  <td className={`num px-4 py-3 ${r.slaSecondsRemaining < 0 ? 'font-semibold text-crimson' : r.status === 'at_risk' ? 'text-amber' : 'text-ink-muted'}`}>
                    {formatSla(r.slaSecondsRemaining)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ${st.pill}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                      {LABELS[r.status]}
                    </span>
                  </td>
                  <td className="num px-4 py-3 text-ink">{formatMoney(r.contractValue)}</td>
                  <td className="px-2 py-3 text-ink-faint">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-ink-faint">
                  No executions match the current filter
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
