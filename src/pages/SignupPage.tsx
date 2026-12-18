import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Command, Database, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

interface SignupPageProps {
  onBack: () => void;
  onSignInInstead: () => void;
  onDemo: () => void;
}

const INCLUDED = [
  'Full operations console — every module',
  'Live sample data preloaded, no setup',
  'SLA watchdog & anomaly flagging',
  'Resolve and escalate from the inspector',
];

export default function SignupPage({ onBack, onSignInInstead, onDemo }: SignupPageProps) {
  const { signUp, configured, enterDemo } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const { error: err, needsConfirmation } = await signUp(email.trim(), password);
      if (err) {
        setError(err);
      } else if (needsConfirmation) {
        enterDemo();
        onDemo();
      }
    } finally {
      setBusy(false);
    }
  };

  const inputBase =
    'h-11 w-full rounded-lg border border-hairline/20 bg-obsidian-900/5 pl-10 pr-11 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/30 dark:bg-obsidian-950/40';

  return (
    <div className="relative flex min-h-screen bg-obsidian-950">
      {/* Form panel */}
      <div className="relative z-10 flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-[54%] lg:px-20">
        <button
          onClick={onBack}
          className="group inline-flex w-fit items-center gap-2 text-xs text-ink-faint transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back to site
        </button>

        <div className="animate-fade-up mt-10 w-full max-w-md">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 ring-1 ring-accent/30">
            <Command className="h-5 w-5 text-accent" />
          </div>

          <p className="num mt-8 text-[10px] tracking-[0.22em] text-accent">CREATE ACCOUNT</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight tracking-tight text-ink">
            Start operating
            <br />
            in the clear.
          </h1>
          <p className="mt-3 text-sm text-ink-muted">
            One account unlocks the full console — every module, every metric.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {!configured && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber/25 bg-amber/10 px-3.5 py-3 text-xs leading-relaxed text-amber">
                <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                The database connection is not active in this preview. You can still explore the full console on sample data below.
              </div>
            )}

            <label className="block">
              <span className="num mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-faint">
                Your name <span className="normal-case tracking-normal">(optional)</span>
              </span>
              <div className="relative">
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Okafor"
                  className={`${inputBase} pl-3.5`}
                />
              </div>
            </label>

            <label className="block">
              <span className="num mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-faint">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className={inputBase}
                />
              </div>
            </label>

            <label className="block">
              <span className="num mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-faint">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={`${inputBase} placeholder:font-body`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint transition-colors hover:text-ink-muted"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p className="animate-fade-in rounded-lg border border-crimson/25 bg-crimson/10 px-3.5 py-2.5 text-xs text-crimson">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all duration-200 hover:bg-accent-soft active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Create my account
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-muted">
            Already have an account?{' '}
            <button onClick={onSignInInstead} className="font-semibold text-accent underline-offset-2 hover:underline">
              Sign in
            </button>
          </p>

          <button
            onClick={onDemo}
            className="group mt-8 flex w-full items-center justify-center gap-2 rounded-lg border border-hairline/20 bg-surface/50 py-3 text-xs font-medium text-ink-muted transition-all duration-200 hover:border-accent/40 hover:text-ink active:scale-[0.99]"
          >
            Skip — just show me the console on sample data
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* Visual panel */}
      <div className="relative z-10 hidden flex-1 items-center justify-center border-l border-hairline/15 lg:flex">
        <div className="max-w-md px-14">
          <p className="num text-[10px] tracking-[0.22em] text-accent">INSIDE THE CONSOLE</p>
          <h2 className="font-display mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-ink">
            Every module open
            <br />
            from minute one.
          </h2>
          <ul className="mt-10 space-y-5">
            {INCLUDED.map((h, i) => (
              <li key={h} className="flex items-start gap-3" style={{ opacity: 1 - i * 0.12 }}>
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/15 ring-1 ring-accent/30">
                  <Check className="h-3 w-3 text-accent" />
                </span>
                <span className="text-sm text-ink-muted">{h}</span>
              </li>
            ))}
          </ul>
          <div className="glass mt-12 p-5">
            <div className="flex items-center justify-between">
              <p className="num text-[10px] uppercase tracking-[0.18em] text-ink-faint">SLA compliance</p>
              <p className="num text-[10px] text-accent">▲ 0.4%</p>
            </div>
            <p className="num mt-2 text-3xl font-semibold text-accent">98.2%</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-faint/15">
              <div className="h-full w-[98.2%] rounded-full bg-gradient-to-r from-accent/60 to-accent" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
