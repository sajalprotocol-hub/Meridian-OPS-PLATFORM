import OpsTable from '../components/OpsTable';
import type { WorkflowRecord } from '../services/types';

interface WorkflowsProps {
  rows: WorkflowRecord[];
  onSelect: (row: WorkflowRecord) => void;
}

export default function Workflows({ rows, onSelect }: WorkflowsProps) {
  return (
    <div className="space-y-5">
      <div>
        <p className="num text-[10px] uppercase tracking-[0.18em] text-accent">Workflow operations</p>
        <h1 className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">All executions</h1>
        <p className="mt-1 text-xs text-ink-faint">Search, filter, sort, and inspect operational workflows.</p>
      </div>
      <OpsTable rows={rows} onSelect={onSelect} />
    </div>
  );
}
