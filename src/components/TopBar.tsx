import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, RefreshCw, Search, Sun } from 'lucide-react';
import type { DateRange, Environment } from '../services/types';

const RANGES: DateRange[] = ['7D', '30D', 'QTD'];

interface TopBarProps {
  environment: Environment;
  onEnvironmentChange: (env: Environment) => void;
  range: DateRange;
  onRangeChange: (r: DateRange) => void;
  onOpenCommand: () => void;
  syncing: boolean;
  lastSyncAt: Date;
  onSignOut: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

export default function TopBar({
  environment,
  onEnvironmentChange,
  range,
  onRangeChange,
  onOpenCommand,
  syncing,
  lastSyncAt,
  onSignOut,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
}: TopBarProps) {
  const [now, setNow] = useState(() => lastSyncAt);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setNow(lastSyncAt);
  }, [lastSyncAt]);

  useEffect(() => {
    timer.current = window.setInterval(() => setNow((d) => new Date(d.getTime() + 1000)), 1000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, []);

  const secsAgo = Math.floor((Date.now() - now.getTime()) / 1000);
  const signedOutLabel = 'Exit console';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-hairline bg-obsidian-950/80 px-4 backdrop-blur-xl lg:px-6">
      <button
        onClick={onOpenMobileMenu}
        aria-label="Open navigation"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface/40 text-ink-muted md:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>
      <button
        onClick={onOpenCommand}
        className="group flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-hairline bg-surface/40 px-3 text-left transition-colors hover:border-slate-400/30 hover:bg-surface/70 sm:max-w-sm"
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
        <span className="truncate text-xs text-ink-faint group-hover:text-ink-muted">Search workflows, incidents, actions…</span>
        <kbd className="num ml-auto hidden shrink-0 rounded border border-hairline bg-obsidian-950/80 px-1.5 py-0.5 text-[10px] text-ink-faint sm:block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center rounded-lg border border-hairline bg-surface/40 p-0.5 md:flex">
          {(['production', 'staging'] as Environment[]).map((env) => (
            <button
              key={env}
              onClick={() => onEnvironmentChange(env)}
              className={`relative rounded-md px-3 py-1.5 text-[11px] font-medium capitalize transition-all duration-200 ${
                environment === env ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
              }`}
            >
              {environment === env && (
                <span className="absolute inset-0 rounded-md bg-accent/15 ring-1 ring-accent/30" />
              )}
              <span className="relative flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${env === 'production' ? 'bg-emerald' : 'bg-amber'}`}
                />
                {env}
              </span>
            </button>
          ))}
        </div>

        <div className="hidden items-center rounded-lg border border-hairline bg-surface/40 p-0.5 sm:flex">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => onRangeChange(r)}
              className={`num rounded-md px-2.5 py-1.5 text-[11px] transition-all duration-200 ${
                range === r ? 'bg-accent/15 text-ink ring-1 ring-accent/30' : 'text-ink-faint hover:text-ink-muted'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface/40 px-3 py-1.5">
          <RefreshCw className={`h-3.5 w-3.5 text-emerald ${syncing ? 'animate-spin' : ''}`} />
          <span className="num hidden text-[10px] text-ink-muted lg:block">
            synced {secsAgo}s ago
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Switch to dark' : 'Switch to light'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface/40 text-ink-faint transition-all duration-200 hover:border-accent/40 hover:bg-accent/10 hover:text-accent active:scale-95"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <button
          onClick={onSignOut}
          title={signedOutLabel}
          className="flex h-9 items-center justify-center gap-2 rounded-lg border border-hairline bg-surface/40 px-3 text-xs font-medium text-ink-muted transition-all duration-200 hover:border-crimson/30 hover:bg-crimson/10 hover:text-crimson active:scale-95"
        >
          {signedOutLabel}
        </button>
      </div>
    </header>
  );
}
