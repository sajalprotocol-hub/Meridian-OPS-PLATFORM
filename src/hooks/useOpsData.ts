import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  makeDepartmentHealth,
  makeLogs,
  makeRevenueSeries,
  makeTelemetry,
  makeWorkflows,
  simulateRequest,
  statusFromSla,
} from '../services/mockData';
import type {
  DateRange,
  DepartmentHealth,
  InspectorData,
  KpiSnapshot,
  RevenueSeriesPoint,
  TelemetryEvent,
  WorkflowRecord,
} from '../services/types';

function buildKpi(workflows: WorkflowRecord[]): KpiSnapshot {
  const critical = workflows.filter((w) => w.status === 'critical').length;
  const atRisk = workflows.filter((w) => w.status === 'at_risk').length;
  const healthy = workflows.filter((w) => w.status === 'healthy').length;
  const scored = workflows.length
    ? (healthy * 100 + atRisk * 70 + critical * 20) / workflows.length
    : 100;
  const sparkBase = 412;
  return {
    mrr: 412_640 + atRisk * -1_820 + critical * -3_400,
    mrrPrev: 398_100,
    varianceBreakdown: [
      { label: 'Expansion', delta: 18_400 },
      { label: 'Churn', delta: -7_260 },
      { label: 'Contraction', delta: -2_180 },
    ],
    mrrSpark: Array.from({ length: 24 }, (_, i) =>
      Math.round(sparkBase * (1 + i * 0.011 + Math.sin(i / 2.4) * 0.03 + (i > 18 ? 0.02 : 0)))
    ),
    throughput: { value: 128_440 - critical * 1_260, deltaPct: 6.8, unit: 'exec / 24h' },
    slaCompliance: {
      value: Math.min(99.9, Math.round(scored * 10) / 10),
      target: 95,
      deltaPct: 0.4,
    },
    criticalIncidents: { count: critical, mttrMinutes: 38, mttrDeltaPct: -12 },
  };
}

export function useOpsData() {
  const [environment, setEnvironment] = useState<'production' | 'staging'>(() =>
    localStorage.getItem('meridian:environment') === 'staging' ? 'staging' : 'production'
  );
  const [range, setRange] = useState<DateRange>(() => {
    const saved = localStorage.getItem('meridian:range');
    return saved === '30D' || saved === 'QTD' ? saved : '7D';
  });
  const [workflows, setWorkflows] = useState<WorkflowRecord[]>(() => {
    const saved = localStorage.getItem('meridian:workflows');
    if (saved) {
      try {
        return JSON.parse(saved) as WorkflowRecord[];
      } catch {
        return makeWorkflows();
      }
    }
    return makeWorkflows();
  });
  const [revenue, setRevenue] = useState<RevenueSeriesPoint[]>(() => makeRevenueSeries('7D'));
  const [departments] = useState<DepartmentHealth[]>(() => makeDepartmentHealth());
  const [telemetry, setTelemetry] = useState<TelemetryEvent[]>(() => {
    const saved = localStorage.getItem('meridian:telemetry');
    if (saved) {
      try {
        return JSON.parse(saved) as TelemetryEvent[];
      } catch {
        return makeTelemetry();
      }
    }
    return makeTelemetry();
  });
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState(new Date());
  const [inspectorData, setInspectorData] = useState<InspectorData | null>(null);
  const tickRef = useRef(0);

  const kpi = useMemo(() => buildKpi(workflows), [workflows]);

  useEffect(() => {
    localStorage.setItem('meridian:environment', environment);
  }, [environment]);

  useEffect(() => {
    localStorage.setItem('meridian:range', range);
  }, [range]);

  useEffect(() => {
    localStorage.setItem('meridian:workflows', JSON.stringify(workflows));
  }, [workflows]);

  useEffect(() => {
    localStorage.setItem('meridian:telemetry', JSON.stringify(telemetry));
  }, [telemetry]);

  // Live SLA countdown drift + occasional new telemetry events.
  useEffect(() => {
    const slaTimer = window.setInterval(() => {
      tickRef.current += 1;
      setWorkflows((prev) =>
        prev.map((w) => {
          const next = w.slaSecondsRemaining - 30;
          return { ...w, slaSecondsRemaining: next, status: statusFromSla(next, w.slaTotalSeconds) };
        })
      );
    }, 30_000);

    const eventTimer = window.setInterval(() => {
      setTelemetry((prev) => {
        const fresh = makeTelemetry(1)[0];
        return [fresh, ...prev].slice(0, 14);
      });
    }, 22_000);

    return () => {
      window.clearInterval(slaTimer);
      window.clearInterval(eventTimer);
    };
  }, []);

  // Regenerate the revenue series when range or environment changes.
  useEffect(() => {
    let cancelled = false;
    setSyncing(true);
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await simulateRequest(makeRevenueSeries(range), { minMs: 220, maxMs: 600 });
        if (!cancelled) {
          setRevenue(res.data);
          setLastSyncAt(new Date());
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load operations data');
        }
      } finally {
        if (!cancelled) {
          setSyncing(false);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [range, environment]);

  const acknowledge = useCallback((id: string) => {
    setTelemetry((prev) => prev.map((e) => (e.id === id ? { ...e, acknowledged: true } : e)));
  }, []);

  const openInspector = useCallback((workflow: WorkflowRecord) => {
    const breached = workflow.status === 'critical';
    setInspectorData({
      workflow,
      logs: makeLogs(workflow),
      timeline: [
        { label: 'Execution accepted', ts: new Date(workflow.startedAt).toISOString(), state: 'done' },
        { label: 'Dependency resolution complete', ts: new Date(new Date(workflow.startedAt).getTime() + 90_000).toISOString(), state: 'done' },
        {
          label: breached ? 'SLA watchdog tripped — escalation path armed' : 'Transform pipeline executing',
          ts: new Date(Date.now() - 120_000).toISOString(),
          state: 'active',
        },
        { label: 'Commit & audit emit', ts: '—', state: 'pending' },
      ],
      error: breached
        ? {
            type: 'https://api.meridian.io/problems/sla-breach',
            title: 'Service Level Agreement Breached',
            status: 504,
            detail: `Execution exceeded its ${Math.round(workflow.slaTotalSeconds / 3600)}h budget in stage "fulfillment-routing". Downstream dependency inventory-svc returned 503 on 3 consecutive attempts.`,
            instance: `meridian://executions/${workflow.id.toLowerCase()}`,
            requestId: `req_${Math.random().toString(36).slice(2, 12)}`,
          }
        : undefined,
    });
  }, []);

  const resolve = useCallback((workflowId: string) => {
    setWorkflows((prev) =>
      prev.map((w) =>
        w.id === workflowId
          ? { ...w, slaSecondsRemaining: w.slaTotalSeconds * 0.9, status: 'healthy' }
          : w
      )
    );
    setTelemetry((prev) => [
      {
        id: `evt_resolve_${Date.now()}`,
        traceId: `res-${Math.random().toString(16).slice(2, 10)}`,
        timestamp: new Date().toISOString(),
        severity: 'healthy',
        source: 'incident-manager',
        message: `Incident resolved on ${workflowId} — KPIs recalculated`,
        acknowledged: false,
        workflowId,
      },
      ...prev,
    ]);
    setInspectorData(null);
  }, []);

  const escalate = useCallback((workflowId: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === workflowId ? { ...w, status: 'critical', slaSecondsRemaining: -600 } : w))
    );
    setTelemetry((prev) => [
      {
        id: `evt_escal_${Date.now()}`,
        traceId: `esc-${Math.random().toString(16).slice(2, 10)}`,
        timestamp: new Date().toISOString(),
        severity: 'critical',
        source: 'incident-manager',
        message: `${workflowId} escalated to on-call secondary rotation`,
        acknowledged: false,
        workflowId,
      },
      ...prev,
    ]);
    setInspectorData(null);
  }, []);

  const acknowledgeIncident = useCallback((workflowId: string) => {
    setTelemetry((prev) =>
      prev.map((event) =>
        event.workflowId === workflowId ? { ...event, acknowledged: true } : event
      )
    );
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem('meridian:workflows');
    localStorage.removeItem('meridian:telemetry');
    localStorage.removeItem('meridian:table-filter');
    localStorage.removeItem('meridian:table-query');
    localStorage.removeItem('meridian:table-sort');
    localStorage.removeItem('meridian:table-direction');
    localStorage.removeItem('meridian:range');
    localStorage.removeItem('meridian:environment');
    setEnvironment('production');
    setRange('7D');
    setWorkflows(makeWorkflows());
    setTelemetry(makeTelemetry());
  }, []);

  const retry = useCallback(() => {
    setError(null);
    setSyncing(true);
    setLoading(true);
    void simulateRequest(makeRevenueSeries(range), { minMs: 220, maxMs: 600 }).then((result) => {
      setRevenue(result.data);
      setSyncing(false);
      setLoading(false);
      setLastSyncAt(new Date());
    }).catch((requestError) => {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load operations data');
      setSyncing(false);
      setLoading(false);
    });
  }, [range]);

  return {
    environment,
    setEnvironment,
    range,
    setRange,
    workflows,
    revenue,
    departments,
    telemetry,
    kpi,
    syncing,
    loading,
    error,
    retry,
    lastSyncAt,
    inspectorData,
    setInspectorData,
    openInspector,
    acknowledge,
    resolve,
    escalate,
    acknowledgeIncident,
    resetDemoData,
  };
}
