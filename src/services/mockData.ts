import type {
  DepartmentHealth,
  LogLine,
  RevenueSeriesPoint,
  SemanticStatus,
  ServiceEnvelope,
  TelemetryEvent,
  WorkflowRecord,
} from './types';

const WORKFLOWS = [
  'Order-to-Cash Sync',
  'Invoice Reconciliation',
  'Fulfillment Routing',
  'Inventory Delta Push',
  'Customer Onboarding',
  'Refund Processing',
  'Warehouse Allocation',
  'Carrier Rate Shopping',
  'Subscription Renewal',
  'Tax Filing Prep',
  'Fraud Scoring Pass',
  'Payment Capture Retry',
  'Support Triage Router',
  'Vendor PO Approval',
  'Returns Authorization',
];

const CLIENTS = [
  'Northwind Logistics',
  'Helios Manufacturing',
  'Cascade Foods Co.',
  'Vantage Retail Group',
  'Atlas Freight',
  'Juniper & Co.',
  'Meridian Health',
  'Solstice Energy',
  'Bluepeak Media',
  'Ironwood Supply',
];

const OWNERS = ['A. Okafor', 'M. Lindqvist', 'R. Tanaka', 'S. Delacroix', 'J. Mercer', 'P. Nair', 'L. Costa'];

const REGIONS = ['us-east-1', 'eu-west-2', 'ap-southeast-1'];

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600_000).toISOString();
}

export function statusFromSla(secondsRemaining: number, total: number): SemanticStatus {
  if (secondsRemaining < 0) return 'critical';
  const ratio = secondsRemaining / Math.max(total, 1);
  if (ratio < 0.2) return 'critical';
  if (ratio < 0.45) return 'at_risk';
  return 'healthy';
}

export function makeWorkflows(count = 14): WorkflowRecord[] {
  const rows: WorkflowRecord[] = [];
  for (let i = 0; i < count; i++) {
    const total = Math.round(rand(4 * 3600, 72 * 3600));
    // Bias so a few items are at risk / breached for a realistic mix.
    const roll = Math.random();
    const fraction = roll < 0.15 ? rand(-0.08, 0.02) : roll < 0.45 ? rand(0.18, 0.42) : rand(0.5, 0.98);
    const remaining = Math.round(total * fraction);
    rows.push({
      id: `WF-${(2841 + i * 7).toString().padStart(5, '0')}`,
      workflow: pick(WORKFLOWS),
      client: pick(CLIENTS),
      owner: pick(OWNERS),
      slaSecondsRemaining: remaining,
      slaTotalSeconds: total,
      status: statusFromSla(remaining, total),
      contractValue: Math.round(rand(4_000, 96_000) / 100) * 100,
      startedAt: hoursAgo(rand(0.2, 40)),
      region: pick(REGIONS),
    });
  }
  return rows;
}

export function makeRevenueSeries(range: '7D' | '30D' | 'QTD'): RevenueSeriesPoint[] {
  const n = range === '7D' ? 7 : range === '30D' ? 15 : 12;
  const pts: RevenueSeriesPoint[] = [];
  let base = 62_000;
  for (let i = 0; i < n; i++) {
    base *= 1 + rand(-0.04, 0.07);
    const target = 64_000 + i * 900;
    const actual = Math.round(base + rand(-6000, 8000));
    const anomaly = i === Math.floor(n * 0.55) || i === Math.floor(n * 0.8);
    pts.push({
      bucket: range === '7D' ? `D+${i + 1}` : range === '30D' ? `W${(i / 2 + 1).toFixed(0)}` : `M${i + 1}`,
      actual: anomaly ? Math.round(actual * 0.62) : actual,
      target,
      fulfillment: Math.round(rand(2100, 4800)),
      anomaly: anomaly || undefined,
    });
  }
  return pts;
}

export function makeDepartmentHealth(): DepartmentHealth[] {
  return [
    { department: 'Logistics', compliance: 97.4, latencyMs: 212, latencyDeltaPct: -4.2, openIncidents: 1, volume: 18420 },
    { department: 'Support', compliance: 98.9, latencyMs: 96, latencyDeltaPct: 2.1, openIncidents: 0, volume: 7315 },
    { department: 'Engineering', compliance: 94.1, latencyMs: 458, latencyDeltaPct: 11.8, openIncidents: 2, volume: 2960 },
    { department: 'Billing', compliance: 99.2, latencyMs: 141, latencyDeltaPct: -1.3, openIncidents: 0, volume: 10234 },
  ];
}

const EVENT_TEMPLATES: { severity: TelemetryEvent['severity']; source: string; message: string }[] = [
  { severity: 'critical', source: 'sla-monitor', message: 'SLA breach imminent — escalation triggered' },
  { severity: 'healthy', source: 'workflow-engine', message: 'Execution completed, state committed' },
  { severity: 'info', source: 'api-gateway', message: 'Cache warmed for /v2/orders aggregate' },
  { severity: 'at_risk', source: 'queue-supervisor', message: 'Consumer lag above soft threshold' },
  { severity: 'healthy', source: 'billing-worker', message: 'Retry succeeded on attempt 2 of 5' },
  { severity: 'critical', source: 'fulfillment-router', message: 'Carrier API timeout, 3 shipments stalled' },
  { severity: 'info', source: 'auth-service', message: 'Service token rotated successfully' },
  { severity: 'healthy', source: 'warehouse-sync', message: 'Inventory delta applied, 1,204 SKUs' },
  { severity: 'at_risk', source: 'payment-processor', message: 'Decline rate elevated in EU corridor' },
  { severity: 'info', source: 'deploy-bot', message: 'Revision v2.41.7 promoted to canary' },
];

function traceId() {
  const hex = () => Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
  return `${hex()}${hex()}-${hex()}-${hex()}-${hex()}-${hex()}${hex()}${hex()}`;
}

export function makeTelemetry(count = 9): TelemetryEvent[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const t = pick(EVENT_TEMPLATES);
    return {
      id: `evt_${i + 1}_${Math.floor(Math.random() * 1e6)}`,
      traceId: traceId(),
      timestamp: new Date(now - i * rand(40_000, 240_000)).toISOString(),
      severity: t.severity,
      source: t.source,
      message: t.message,
      acknowledged: false,
      workflowId: t.severity === 'info' ? undefined : `WF-${(2841 + Math.floor(rand(0, 14)) * 7).toString().padStart(5, '0')}`,
    };
  });
}

export function makeLogs(workflow: WorkflowRecord) {
  const base: { level: LogLine['level']; message: string }[] = [
    { level: 'INFO' as const, message: `Execution ${workflow.id} accepted, idempotency key verified` },
    { level: 'INFO' as const, message: `Fetched customer record for ${workflow.client} (${workflow.region})` },
    { level: 'INFO' as const, message: 'Transform pipeline applied 14 rules, 0 rejections' },
  ];
  if (workflow.status !== 'healthy') {
    base.push({
      level: 'WARN' as const,
      message: `SLA budget at ${Math.round((workflow.slaSecondsRemaining / workflow.slaTotalSeconds) * 100)}% — watchdog armed`,
    });
  }
  if (workflow.status === 'critical') {
    base.push({
      level: 'ERROR' as const,
      message: 'Upstream dependency timeout after 30000ms, retry scheduled',
    });
  }
  base.push({ level: 'INFO' as const, message: 'Heartbeat emitted to telemetry bus' });
  const start = new Date(workflow.startedAt).getTime();
  return base.map((l, i) => ({ ...l, ts: new Date(start + i * 45_000).toISOString() }));
}

/** Simulates a federated API call with realistic latency and cache-hit behavior. */
export async function simulateRequest<T>(payload: T, opts?: { minMs?: number; maxMs?: number }): Promise<ServiceEnvelope<T>> {
  const minMs = opts?.minMs ?? 140;
  const maxMs = opts?.maxMs ?? 420;
  await new Promise((r) => setTimeout(r, rand(minMs, maxMs)));
  return {
    data: payload,
    meta: {
      latencyMs: Math.round(rand(minMs, maxMs)),
      cacheHit: Math.random() < 0.35,
      idempotencyKey: `idem_${crypto.randomUUID().slice(0, 18)}`,
    },
  };
}

export function formatSla(seconds: number): string {
  const abs = Math.abs(seconds);
  const d = Math.floor(abs / 86400);
  const h = Math.floor((abs % 86400) / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = Math.floor(abs % 60);
  const core = d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
  return seconds < 0 ? `-${core}` : core;
}

export function formatMoney(n: number, compact = false): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(n);
}

export function timeAgo(iso: string): string {
  const secs = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (secs < 60) return `${secs}s ago`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  return `${Math.floor(secs / 3600)}h ago`;
}
