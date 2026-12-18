import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Check, Command, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { Database } from 'lucide-react';

interface AuthPageProps {
  onBack: () => void;
  onGoToSignup: () => void;
}

const HIGHLIGHTS = [
  'Live SLA countdowns on every execution',
  'RFC 7807 diagnostics with one-click resolution',
  'Command palette for keyboard-first operators',
];

export default function AuthPage({ onBack, onGoToSignup }: AuthPageProps) {
  const { signIn, signUp, configured } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const switchMode = (next: 'signin' | 'signup') => {
    if (next === 'signup') {
      onGoToSignup();
      return;
    }
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await signIn(email.trim(), password);
        if (err) setError(err);
      } else {
        const { error: err, needsConfirmation } = await signUp(email.trim(), password);
        if (err) {
          setError(err);
        } else if (needsConfirmation) {
          setNotice('Account created. Check your inbox to confirm your email, then sign in.');
          switchMode('signin');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen bg-obsidian-950">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 right-0 h-[420px] w-[600px] rounded-full bg-accent/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[360px] w-[480px] rounded-full bg-emerald/[0.04] blur-[110px]" />
      </div>

      {/* Form panel */}
      <div className="relative z-10 flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-[54%] lg:px-20">
        <button
          onClick={onBack}
          className="group inline-flex w-fit items-center gap-2 text-xs text-ink-faint transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back to site
        </button>

        <div className="animate-fade-up mt-10 w-full max-w-sm">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 ring-1 ring-accent/30">
            <Command className="h-4.5 h-5 w-5 text-accent-soft" />
          </div>

          <h1 className="font-display mt-6 text-3xl font-semibold tracking-tight text-ink">
            {mode === 'signin' ? 'Welcome back, operator' : 'Create your workspace'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {mode === 'signin'
              ? 'Sign in to open the operations console.'
              : 'One account unlocks the full intelligence platform.'}
          </p>

          <div className="mt-7 flex rounded-lg border border-hairline bg-surface/40 p-1">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`relative flex-1 rounded-md py-2 text-xs font-medium transition-all duration-200 ${
                  mode === m ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
                }`}
              >
                {mode === m && <span className="absolute inset-0 rounded-md bg-accent/15 ring-1 ring-accent/30" />}
                <span className="relative">{m === 'signin' ? 'Sign in' : 'Create account'}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {!configured && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber/25 bg-amber/10 px-3.5 py-3 text-xs leading-relaxed text-amber">
                <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                The database connection is not active in this preview. Connect a database in Bolt's database settings to enable accounts — the rest of the site works in the meantime.
              </div>
            )}
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-ink-faint">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="h-11 w-full rounded-lg border border-hairline bg-obsidian-900/70 pl-10 pr-3 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/30"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-ink-faint">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="num h-11 w-full rounded-lg border border-hairline bg-obsidian-900/70 pl-10 pr-11 text-sm text-ink placeholder:text-ink-faint placeholder:font-body transition-colors focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/30"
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
            {notice && (
              <p className="animate-fade-in rounded-lg border border-emerald/25 bg-emerald/10 px-3.5 py-2.5 text-xs text-emerald">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !configured}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all duration-200 hover:bg-accent-soft active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in to console
            </button>
          </form>
        </div>
      </div>

      {/* Visual panel */}
      <div className="relative z-10 hidden flex-1 items-center justify-center border-l border-hairline lg:flex">
        <div className="max-w-md px-14">
          <p className="num text-[11px] uppercase tracking-[0.2em] text-accent-soft">Inside the console</p>
          <h2 className="font-display mt-4 text-4xl font-semibold leading-tight tracking-tight text-ink">
            The whole operation, on one screen.
          </h2>
          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map((h, i) => (
              <li key={h} className="flex items-start gap-3" style={{ opacity: 1 - i * 0.15 }}>
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald/15 ring-1 ring-emerald/30">
                  <Check className="h-3 w-3 text-emerald" />
                </span>
                <span className="text-sm text-ink-muted">{h}</span>
              </li>
            ))}
          </ul>
          <div className="glass mt-12 p-5">
            <div className="flex items-center justify-between">
              <p className="num text-[10px] uppercase tracking-widest text-ink-faint">SLA compliance</p>
              <p className="num text-[10px] text-emerald">▲ 0.4%</p>
            </div>
            <p className="num mt-2 text-3xl font-semibold text-emerald">98.2%</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-faint/15">
              <div className="h-full w-[98.2%] rounded-full bg-gradient-to-r from-emerald/60 to-emerald" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
