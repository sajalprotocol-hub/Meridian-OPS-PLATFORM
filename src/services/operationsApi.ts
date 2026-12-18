import {
  makeDepartmentHealth,
  makeRevenueSeries,
  makeTelemetry,
  makeWorkflows,
  simulateRequest,
} from './mockData';
import type {
  DepartmentHealth,
  IncidentRecord,
  KpiSnapshot,
  RevenueSeriesPoint,
  TelemetryEvent,
  WorkflowRecord,
  DateRange,
  Environment,
  ServiceEnvelope,
  ErrorPayload,
} from './types';

export interface ApiErrorPayload extends ErrorPayload {
  retryAfterMs?: number;
}

export interface OperationsQuery {
  range: DateRange;
  environment: Environment;
  signal?: AbortSignal;
}

export interface OperationsRepository {
  workflows(query: OperationsQuery): Promise<ServiceEnvelope<WorkflowRecord[]>>;
  revenue(query: OperationsQuery): Promise<ServiceEnvelope<RevenueSeriesPoint[]>>;
  departments(query: OperationsQuery): Promise<ServiceEnvelope<DepartmentHealth[]>>;
  telemetry(query: OperationsQuery): Promise<ServiceEnvelope<TelemetryEvent[]>>;
  incidents(query: OperationsQuery): Promise<ServiceEnvelope<IncidentRecord[]>>;
  kpis(query: OperationsQuery): Promise<ServiceEnvelope<KpiSnapshot>>;
}

export interface OperationsApiConfig {
  restUrl?: string;
  googleSheetsUrl?: string;
  apiToken?: string;
  retryCount?: number;
  retryBackoffMs?: number;
}

async function fetchJson<T>(url: string, signal: AbortSignal | undefined, token: string | undefined, retries: number, backoff: number): Promise<T> {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      const response = await fetch(url, {
        signal,
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!response.ok) {
        let payload: ApiErrorPayload | undefined;
        try {
          payload = await response.json();
        } catch {
          payload = undefined;
        }
        throw Object.assign(new Error(payload?.detail ?? `Request failed (${response.status})`), {
          status: response.status,
          payload,
        });
      }
      return await response.json() as T;
    } catch (error) {
      if (attempt >= retries || (error instanceof DOMException && error.name === 'AbortError')) throw error;
      await new Promise((resolve) => setTimeout(resolve, backoff * 2 ** attempt));
      attempt += 1;
    }
  }
  throw new Error('Request retry limit reached');
}

function buildIncidents(workflows: WorkflowRecord[]): IncidentRecord[] {
  return workflows
    .filter((workflow) => workflow.status !== 'healthy')
    .map((workflow, index) => ({
      id: `INC-${String(5001 + index).padStart(5, '0')}`,
      title: workflow.status === 'critical' ? 'SLA breach detected' : 'SLA budget at risk',
      summary: `${workflow.workflow} for ${workflow.client}`,
      severity: workflow.status === 'critical' ? 'critical' : 'warning',
      status: 'open',
      source: 'sla-monitor',
      workflowId: workflow.id,
      owner: workflow.owner,
      openedAt: new Date(Date.now() - (index + 1) * 22 * 60_000).toISOString(),
      updatedAt: new Date(Date.now() - index * 6 * 60_000).toISOString(),
      traceId: `trace-${workflow.id.toLowerCase()}-${index}`,
    }));
}

function buildKpis(workflows: WorkflowRecord[]): KpiSnapshot {
  const critical = workflows.filter((item) => item.status === 'critical').length;
  const atRisk = workflows.filter((item) => item.status === 'at_risk').length;
  const healthy = workflows.filter((item) => item.status === 'healthy').length;
  const score = workflows.length ? (healthy * 100 + atRisk * 70 + critical * 20) / workflows.length : 100;
  return {
    mrr: 412640 - atRisk * 1820 - critical * 3400,
    mrrPrev: 398100,
    varianceBreakdown: [
      { label: 'Expansion', delta: 18400 },
      { label: 'Churn', delta: -7260 },
      { label: 'Contraction', delta: -2180 },
    ],
    mrrSpark: Array.from({ length: 24 }, (_, index) => Math.round(412 * (1 + index * 0.011 + Math.sin(index / 2.4) * 0.03))),
    throughput: { value: 128440 - critical * 1260, deltaPct: 6.8, unit: 'exec / 24h' },
    slaCompliance: { value: Math.min(99.9, Math.round(score * 10) / 10), target: 95, deltaPct: 0.4 },
    criticalIncidents: { count: critical, mttrMinutes: 38, mttrDeltaPct: -12 },
  };
}

export function createOperationsRepository(config: OperationsApiConfig = {}): OperationsRepository {
  const restUrl = config.restUrl ?? (import.meta.env.VITE_OPERATIONS_API_URL as string | undefined);
  const sheetsUrl = config.googleSheetsUrl ?? (import.meta.env.VITE_GOOGLE_SHEETS_URL as string | undefined);
  const token = config.apiToken ?? (import.meta.env.VITE_OPERATIONS_API_TOKEN as string | undefined);
  const retries = config.retryCount ?? 2;
  const backoff = config.retryBackoffMs ?? 250;
  const remoteUrl = restUrl ?? sheetsUrl;

  const fetchCollection = async <T>(collection: string, query: OperationsQuery): Promise<ServiceEnvelope<T[]>> => {
    if (remoteUrl) {
      const separator = remoteUrl.includes('?') ? '&' : '?';
      const url = `${remoteUrl}${separator}collection=${encodeURIComponent(collection)}&range=${query.range}&environment=${query.environment}`;
      const payload = await fetchJson<{ data?: T[] }>(url, query.signal, token, retries, backoff);
      return simulateRequest(payload.data ?? [], { minMs: 0, maxMs: 1 });
    }
    let data: T[] = [];
    if (collection === 'workflows') data = makeWorkflows() as T[];
    if (collection === 'revenue') data = makeRevenueSeries(query.range) as T[];
    if (collection === 'departments') data = makeDepartmentHealth() as T[];
    if (collection === 'telemetry') data = makeTelemetry() as T[];
    if (collection === 'incidents') data = buildIncidents(makeWorkflows()) as T[];
    return simulateRequest(data);
  };

  return {
    async workflows(query) { return fetchCollection<WorkflowRecord>('workflows', query); },
    async revenue(query) { return fetchCollection<RevenueSeriesPoint>('revenue', query); },
    async departments(query) { return fetchCollection<DepartmentHealth>('departments', query); },
    async telemetry(query) { return fetchCollection<TelemetryEvent>('telemetry', query); },
    async incidents(query) { return fetchCollection<IncidentRecord>('incidents', query); },
    async kpis(query) {
      const result = await fetchCollection<WorkflowRecord>('workflows', query);
      return simulateRequest(buildKpis(result.data));
    },
  };
}

export const operationsApi = createOperationsRepository();
