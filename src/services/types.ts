export type SemanticStatus = 'healthy' | 'at_risk' | 'critical';

export type Department = 'Logistics' | 'Support' | 'Engineering' | 'Billing';

export type Environment = 'production' | 'staging';

export type DateRange = '7D' | '30D' | 'QTD';

export interface WorkflowRecord {
  id: string;
  workflow: string;
  client: string;
  owner: string;
  /** Seconds remaining before SLA breach; negative means already breached. */
  slaSecondsRemaining: number;
  slaTotalSeconds: number;
  status: SemanticStatus;
  contractValue: number;
  startedAt: string;
  region: string;
}

export interface KpiSnapshot {
  mrr: number;
  mrrPrev: number;
  varianceBreakdown: { label: string; delta: number }[];
  mrrSpark: number[];
  throughput: { value: number; deltaPct: number; unit: string };
  slaCompliance: { value: number; target: number; deltaPct: number };
  criticalIncidents: { count: number; mttrMinutes: number; mttrDeltaPct: number };
}

export interface RevenueSeriesPoint {
  bucket: string;
  actual: number;
  target: number;
  fulfillment: number;
  anomaly?: boolean;
}

export interface DepartmentHealth {
  department: Department;
  compliance: number;
  latencyMs: number;
  latencyDeltaPct: number;
  openIncidents: number;
  volume: number;
}

export interface TelemetryEvent {
  id: string;
  traceId: string;
  timestamp: string;
  severity: SemanticStatus | 'info';
  source: string;
  message: string;
  acknowledged: boolean;
  workflowId?: string;
}

export interface LogLine {
  ts: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
}

export interface ErrorPayload {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  requestId: string;
}

export interface InspectorData {
  workflow: WorkflowRecord;
  logs: LogLine[];
  timeline: { label: string; ts: string; state: 'done' | 'active' | 'pending' }[];
  error?: ErrorPayload;
}

export interface ServiceEnvelope<T> {
  data: T;
  meta: {
    latencyMs: number;
    cacheHit: boolean;
    idempotencyKey: string;
  };
}

export type IncidentSeverity = 'warning' | 'critical';
export type IncidentStatus = 'open' | 'acknowledged' | 'resolved';

export interface IncidentRecord {
  id: string;
  title: string;
  summary: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  source: string;
  workflowId: string;
  owner: string;
  openedAt: string;
  updatedAt: string;
  traceId: string;
}

export interface OperationsFilterState {
  range: DateRange;
  environment: Environment;
  status: 'all' | SemanticStatus;
  query: string;
  sortKey: 'id' | 'slaSecondsRemaining' | 'contractValue';
  sortAscending: boolean;
}
