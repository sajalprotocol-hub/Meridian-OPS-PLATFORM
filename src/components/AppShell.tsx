import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import CommandPalette from './CommandPalette';
import type { DateRange, Environment } from '../services/types';
import ToastStack, { type ToastMessage } from './ToastStack';

interface AppShellProps {
  children: ReactNode;
  path: string;
  onNavigate: (path: string) => void;
  environment: Environment;
  onEnvironmentChange: (environment: Environment) => void;
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
  syncing: boolean;
  lastSyncAt: Date;
  onSignOut: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onCommandAction: (item: { action?: string }) => void;
  toasts: ToastMessage[];
  onDismissToast: (id: number) => void;
}

export default function AppShell(props: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="min-h-screen bg-obsidian-950">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 left-1/4 h-[420px] w-[620px] rounded-full bg-accent/[0.05] blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[360px] w-[520px] rounded-full bg-emerald/[0.03] blur-[110px]" />
      </div>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-obsidian-950/70 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        path={props.path}
        onNavigate={(path) => {
          props.onNavigate(path);
          setMobileOpen(false);
        }}
      />
      <div className={`relative z-10 flex min-h-screen flex-col transition-all duration-300 ${collapsed ? 'md:pl-16' : 'md:pl-[220px]'}`}>
        <TopBar
          environment={props.environment}
          onEnvironmentChange={props.onEnvironmentChange}
          range={props.range}
          onRangeChange={props.onRangeChange}
          onOpenCommand={() => setCommandOpen(true)}
          syncing={props.syncing}
          lastSyncAt={props.lastSyncAt}
          onSignOut={props.onSignOut}
          theme={props.theme}
          onToggleTheme={props.onToggleTheme}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 space-y-6 p-4 lg:p-6">{props.children}</main>
      </div>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} onAction={props.onCommandAction} />
      <ToastStack toasts={props.toasts} onDismiss={props.onDismissToast} />
    </div>
  );
}
