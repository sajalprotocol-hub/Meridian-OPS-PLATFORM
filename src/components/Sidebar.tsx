import {
  Activity,
  BarChart3,
  Boxes,
  ChevronsLeft,
  Command,
  CreditCard,
  LayoutDashboard,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Overview', path: '/dashboard' },
  { icon: Activity, label: 'Incidents', path: '/incidents' },
  { icon: Boxes, label: 'Workflows', path: '/workflows' },
  { icon: Users, label: 'Teams', path: '/teams' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: CreditCard, label: 'Settings', path: '/settings' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  path: string;
  onNavigate: (path: string) => void;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose, path, onNavigate }: SidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col border-r border-hairline bg-obsidian-900/95 backdrop-blur-xl transition-all duration-300 ease-out md:z-40 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0 ${collapsed ? 'md:w-16' : 'md:w-[220px]'}`}
    >
      <button
        onClick={onMobileClose}
        aria-label="Close sidebar"
        className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg border border-hairline text-ink-faint md:hidden"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex h-16 items-center gap-3 px-4 shrink-0">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/15 ring-1 ring-accent/30">
          <Command className="h-4 w-4 text-accent-soft" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-display text-sm font-600 font-semibold tracking-tight text-ink">Meridian</p>
            <p className="num truncate text-[10px] text-ink-faint">OPS-PLATFORM</p>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="mx-3 mb-4 rounded-lg border border-hairline bg-surface/50 p-2.5">
          <p className="text-[10px] uppercase tracking-widest text-ink-faint">Workspace</p>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-gradient-to-br from-accent to-emerald/70" />
            <span className="truncate text-xs font-medium text-ink">Acme Global Ops</span>
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-1 px-2">
        {NAV_ITEMS.map(({ icon: Icon, label, path: itemPath }) => {
          const active =
            path === itemPath &&
            ((label === 'Overview' && path === '/dashboard') ||
              (label === 'Incidents' && path === '/incidents') ||
              (label === 'Workflows' && path === '/workflows') ||
              (label === 'Teams' && path === '/teams') ||
              (label === 'Analytics' && path === '/analytics') ||
              (label === 'Settings' && path === '/settings'));
          return (
          <button
            key={label}
            onClick={() => onNavigate(itemPath)}
            title={collapsed ? label : undefined}
            className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
              collapsed ? 'justify-center' : ''
            } ${
              active
                ? 'bg-accent/12 text-ink shadow-[inset_0_0_0_1px_rgba(99,102,241,0.25)]'
                : 'text-ink-muted hover:bg-white/5 hover:text-ink'
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${active ? 'text-accent-soft' : ''}`} />
            {!collapsed && <span className="truncate">{label}</span>}
            {active && !collapsed && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
          </button>
          );
        })}
      </nav>

      <div className="border-t border-hairline p-3 shrink-0">
        <div
          className={`flex items-center gap-2 rounded-lg bg-surface/50 p-2 ${collapsed ? 'justify-center' : ''}`}
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-emerald" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink">All systems nominal</p>
              <p className="num text-[9px] text-ink-faint">99.98% uptime · 43ms</p>
            </div>
          )}
        </div>
        <button
          onClick={onToggle}
          className={`mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-faint transition-colors hover:bg-white/5 hover:text-ink-muted ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <ChevronsLeft className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
