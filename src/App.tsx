import { useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import KpiStrip from './components/KpiStrip';
import RevenueChart from './components/RevenueChart';
import HealthMatrix from './components/HealthMatrix';
import OpsTable from './components/OpsTable';
import TelemetryFeed from './components/TelemetryFeed';
import Inspector from './components/Inspector';
import Landing from './pages/Landing';
import AuthPage from './pages/AuthPage';
import SignupPage from './pages/SignupPage';
import Workflows from './pages/Workflows';
import Incidents from './pages/Incidents';
import Settings from './pages/Settings';
import Teams from './pages/Teams';
import Analytics from './pages/Analytics';
import { useAuth } from './auth/AuthContext';
import { useTheme } from './hooks/useTheme';
import { useOpsData } from './hooks/useOpsData';
import type { TelemetryEvent, WorkflowRecord } from './services/types';
import type { ToastMessage } from './components/ToastStack';

export default function App() {
  const { session, loading, signOut, demoMode, enterDemo, exitDemo } = useAuth();
  const [path, setPath] = useState(() => window.location.pathname === '/' ? '/' : window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      '/': 'Meridian — Operations Intelligence',
      '/dashboard': 'Operations Overview — Meridian',
      '/workflows': 'Workflows — Meridian',
      '/incidents': 'Incidents — Meridian',
      '/settings': 'Settings — Meridian',
      '/teams': 'Teams — Meridian',
      '/analytics': 'Analytics — Meridian',
      '/auth': 'Sign In — Meridian',
      '/signup': 'Create Account — Meridian',
    };
    document.title = titles[path] ?? 'Page Not Found — Meridian';
  }, [path]);

  const navigate = (nextPath: string) => {
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  };

  // A returning signed-in visitor skips straight to the console.
  useEffect(() => {
    if (!loading && session && path === '/') navigate('/dashboard');
  }, [loading, session, path]);

  useEffect(() => {
    const consoleRoutes = ['/dashboard', '/workflows', '/incidents', '/settings', '/teams', '/analytics'];
    if (!loading && consoleRoutes.includes(path) && !session && !demoMode) {
      navigate('/');
    }
  }, [loading, session, demoMode, path]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-obsidian-950">
        <div className="flex items-center gap-3 text-sm text-ink-faint">
          <span className="h-2 w-2 animate-pulse-dot rounded-full bg-accent" />
          Establishing secure session…
        </div>
      </div>
    );
  }

  if (path === '/') {
    return (
      <Landing
        onEnter={() => {
          enterDemo();
          navigate('/dashboard');
        }}
        onSignup={() => navigate('/signup')}
        onDemo={() => {
          enterDemo();
          navigate('/dashboard');
        }}
        signedIn={!!session}
      />
    );
  }

  if (path === '/auth') {
    return <AuthPage onBack={() => navigate('/')} onGoToSignup={() => navigate('/signup')} />;
  }

  if (path === '/signup') {
    return (
      <SignupPage
        onBack={() => navigate('/')}
        onSignInInstead={() => navigate('/auth')}
        onDemo={() => {
          enterDemo();
          navigate('/dashboard');
        }}
      />
    );
  }

  return (
    <Console
      path={path}
      onNavigate={navigate}
      onLeave={session ? () => { void signOut(); navigate('/'); } : () => { exitDemo(); navigate('/'); }}
      signedIn={!!session}
    />
  );
}

function Console({
  path,
  onNavigate,
  onLeave,
  signedIn,
}: {
  path: string;
  onNavigate: (path: string) => void;
  onLeave: () => void;
  signedIn: boolean;
}) {
  const ops = useOpsData();
  const { theme, toggle } = useTheme();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    setToasts((current) => [
      ...current,
      { ...toast, id: Date.now() + Math.floor(Math.random() * 1000) },
    ]);
  };

  const dismissToast = (id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const handleCommand = (item: { action?: string; label?: string }) => {
    const a = item.action ?? '';
    if (a.startsWith('env:')) ops.setEnvironment(a.slice(4) as 'production' | 'staging');
    if (item.label?.includes('Overview')) onNavigate('/dashboard');
    if (item.label?.includes('Workflows')) onNavigate('/workflows');
    if (item.label?.includes('Telemetry') || item.label?.includes('Incidents')) onNavigate('/incidents');
    if (item.label?.includes('Analytics')) onNavigate('/analytics');
    if (item.label?.includes('Teams')) onNavigate('/teams');
    if (item.label?.includes('Settings')) onNavigate('/settings');
    if (item.label?.includes('Acknowledge all')) {
      ops.workflows.forEach((workflow) => ops.acknowledgeIncident(workflow.id));
    }
  };

  const handleRowSelect = (row: WorkflowRecord) => ops.openInspector(row);
  const handleEventSelect = (e: TelemetryEvent) => {
    if (!e.workflowId) return;
    const wf = ops.workflows.find((w) => w.id === e.workflowId);
    if (wf) ops.openInspector(wf);
  };

  const acknowledgedIds = new Set(
    ops.telemetry
      .filter((event) => event.acknowledged)
      .map((event) => event.workflowId)
      .filter((id): id is string => Boolean(id))
  );

  let content;
  if (path === '/workflows') {
    content = <Workflows rows={ops.workflows} onSelect={handleRowSelect} />;
  } else if (path === '/incidents') {
    content = (
      <Incidents
        workflows={ops.workflows}
        telemetryAcknowledgedIds={acknowledgedIds}
        onSelect={handleRowSelect}
        onAcknowledge={(workflowId) => {
          ops.acknowledgeIncident(workflowId);
          showToast({ title: 'Incident acknowledged', description: `${workflowId} is now marked for follow-up.`, tone: 'success' });
        }}
      />
    );
  } else if (path === '/settings') {
    content = (
      <Settings
        onReset={() => {
          ops.resetDemoData();
          showToast({ title: 'Demo data reset', description: 'Workflows, filters, and incident state were restored.', tone: 'info' });
        }}
        sessionReady={signedIn}
      />
    );
  } else if (path === '/teams') {
    content = <Teams />;
  } else if (path === '/analytics') {
    content = <Analytics revenue={ops.revenue} departments={ops.departments} />;
  } else if (!['/dashboard', '/workflows', '/incidents', '/settings', '/teams', '/analytics'].includes(path)) {
    content = (
      <section className="grid min-h-[calc(100vh-7rem)] place-items-center">
        <div className="max-w-md text-center">
          <p className="num text-[10px] uppercase tracking-[0.22em] text-accent">404 / Route not found</p>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-ink">This view does not exist.</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            The address may have changed or the route may not be available in this workspace.
          </p>
          <button
            onClick={() => onNavigate('/dashboard')}
            className="mt-6 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/20"
          >
            Return to dashboard
          </button>
        </div>
      </section>
    );
  } else {
    content = (
      <>
        {ops.error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-crimson/25 bg-crimson/10 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-crimson">Operations data unavailable</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">{ops.error}</p>
            </div>
            <button onClick={ops.retry} className="rounded-md border border-crimson/30 px-3 py-2 text-xs font-semibold text-crimson">
              Retry
            </button>
          </div>
        )}
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-ink">Operations Overview</h1>
            <p className="num mt-1 text-[11px] text-ink-faint">
              {ops.environment === 'production' ? 'PROD' : 'STAGING'} · us-east-1 · federated latency 187ms
              {!signedIn && ' · SAMPLE DATA'}
            </p>
          </div>
        </div>
        {ops.loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading operations data">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-xl border border-hairline bg-surface/40" />
            ))}
          </div>
        ) : ops.workflows.length === 0 ? (
          <div className="grid min-h-28 place-items-center rounded-xl border border-hairline bg-surface/30 text-sm text-ink-faint">
            No operations data is available for this environment.
          </div>
        ) : (
          <KpiStrip kpi={ops.kpi} />
        )}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7"><RevenueChart data={ops.revenue} /></div>
          <div className="lg:col-span-5"><HealthMatrix data={ops.departments} /></div>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8"><OpsTable rows={ops.workflows} onSelect={handleRowSelect} /></div>
          <div className="lg:col-span-4">
            <TelemetryFeed events={ops.telemetry} onAcknowledge={ops.acknowledge} onSelect={handleEventSelect} />
          </div>
        </div>
      </>
    );
  }

  return (
    <AppShell
      path={path}
      onNavigate={onNavigate}
      environment={ops.environment}
      onEnvironmentChange={ops.setEnvironment}
      range={ops.range}
      onRangeChange={ops.setRange}
      syncing={ops.syncing}
      lastSyncAt={ops.lastSyncAt}
      onSignOut={onLeave}
      theme={theme}
      onToggleTheme={toggle}
      onCommandAction={handleCommand}
      toasts={toasts}
      onDismissToast={dismissToast}
    >
      {content}
      <Inspector
        data={ops.inspectorData}
        onClose={() => ops.setInspectorData(null)}
        onAcknowledge={(workflowId) => {
          ops.acknowledgeIncident(workflowId);
          showToast({ title: 'Workflow acknowledged', description: `${workflowId} has been added to the active response.`, tone: 'success' });
        }}
        onResolve={(workflowId) => {
          ops.resolve(workflowId);
          showToast({ title: 'Incident resolved', description: `${workflowId} is healthy and KPIs were recalculated.`, tone: 'success' });
        }}
        onEscalate={(workflowId) => {
          ops.escalate(workflowId);
          showToast({ title: 'Incident escalated', description: `${workflowId} was sent to the secondary rotation.`, tone: 'warning' });
        }}
      />
    </AppShell>
  );
}
