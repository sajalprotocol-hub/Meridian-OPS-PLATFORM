import { RotateCcw, ShieldCheck } from 'lucide-react';

interface SettingsProps {
  onReset: () => void;
  sessionReady: boolean;
}

export default function Settings({ onReset, sessionReady }: SettingsProps) {
  return (
    <div className="space-y-5">
      <div>
        <p className="num text-[10px] uppercase tracking-[0.18em] text-accent">Workspace</p>
        <h1 className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">Settings</h1>
      </div>
      <section className="max-w-2xl rounded-xl border border-hairline bg-surface/40 p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Demo session</h2>
            <p className="mt-1 text-xs text-ink-faint">{sessionReady ? 'Local session is active and preferences are persisted.' : 'No remote authentication configured.'}</p>
          </div>
        </div>
      </section>
      <section className="max-w-2xl rounded-xl border border-hairline bg-surface/40 p-5">
        <h2 className="text-sm font-semibold text-ink">Reset demo data</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-faint">Restore sample workflows, telemetry, filters, environment, and date range.</p>
        <button onClick={onReset} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-crimson/25 bg-crimson/10 px-4 py-2.5 text-xs font-semibold text-crimson hover:bg-crimson/15">
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </section>
    </div>
  );
}
