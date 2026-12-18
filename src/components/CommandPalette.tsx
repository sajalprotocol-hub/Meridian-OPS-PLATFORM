import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, X } from 'lucide-react';

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  group: string;
  action?: string;
}

const ITEMS: CommandItem[] = [
  { id: 'c1', label: 'Go to Overview', hint: 'Dashboard', group: 'Navigation', action: 'nav' },
  { id: 'c2', label: 'Go to Telemetry', hint: 'Live event stream', group: 'Navigation', action: 'nav' },
  { id: 'c3', label: 'Go to Workflows', hint: 'Operations queue', group: 'Navigation', action: 'nav' },
  { id: 'c9', label: 'Go to Incidents', hint: 'Incident response', group: 'Navigation', action: 'nav' },
  { id: 'c10', label: 'Go to Analytics', hint: 'Performance analysis', group: 'Navigation', action: 'nav' },
  { id: 'c11', label: 'Go to Teams', hint: 'Team ownership', group: 'Navigation', action: 'nav' },
  { id: 'c12', label: 'Go to Settings', hint: 'Workspace preferences', group: 'Navigation', action: 'nav' },
  { id: 'c4', label: 'Switch to Production', hint: 'Environment', group: 'Environment', action: 'env:production' },
  { id: 'c5', label: 'Switch to Staging', hint: 'Environment', group: 'Environment', action: 'env:staging' },
  { id: 'c6', label: 'Acknowledge all critical incidents', hint: 'Bulk action', group: 'Actions', action: 'ack' },
  { id: 'c7', label: 'Refresh telemetry feed', hint: 'Re-sync data', group: 'Actions', action: 'refresh' },
  { id: 'c8', label: 'Export operations ledger', hint: 'CSV snapshot', group: 'Actions', action: 'export' },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onAction: (item: CommandItem) => void;
}

export default function CommandPalette({ open, onClose, onAction }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ITEMS.filter((i) => i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q)) : ITEMS;
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIndex((i) => Math.min(i + 1, results.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && results[index]) {
        onAction(results[index]);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, index, onAction, onClose]);

  if (!open) return null;

  let lastGroup = '';

  return (
    <div className="scrim-enter fixed inset-0 z-[70] flex items-start justify-center bg-obsidian-950/70 px-4 pt-[14vh] backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass animate-fade-up w-full max-w-lg overflow-hidden rounded-2xl bg-surface/90 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
        style={{ backdropFilter: 'blur(24px)' }}
      >
        <div className="flex items-center gap-3 border-b border-hairline px-4">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            placeholder="Type a command or search…"
            className="h-12 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <button onClick={onClose} className="text-ink-faint transition-colors hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="scrollbar-thin max-h-80 overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-ink-faint">No matching commands</p>
          )}
          {results.map((item, i) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            return (
              <div key={item.id}>
                {showGroup && (
                  <p className="px-3 pb-1 pt-2 text-[10px] uppercase tracking-widest text-ink-faint">{item.group}</p>
                )}
                <button
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => {
                    onAction(item);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    i === index ? 'bg-accent/15 text-ink ring-1 ring-accent/25' : 'text-ink-muted'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[10px] text-ink-faint">{item.hint}</span>
                    {i === index && <CornerDownLeft className="h-3 w-3 text-accent-soft" />}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
