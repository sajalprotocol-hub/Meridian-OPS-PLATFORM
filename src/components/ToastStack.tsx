import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone?: 'success' | 'warning' | 'info';
}

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export default function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => onDismiss(toast.id), 4200)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toasts, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = toast.tone === 'warning' ? AlertTriangle : toast.tone === 'info' ? Info : CheckCircle2;
        const iconClass =
          toast.tone === 'warning'
            ? 'text-amber'
            : toast.tone === 'info'
              ? 'text-accent'
              : 'text-emerald';
        return (
          <div key={toast.id} className="flex items-start gap-3 rounded-xl border border-hairline bg-obsidian-900/95 p-3.5 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink">{toast.title}</p>
              {toast.description && <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{toast.description}</p>}
            </div>
            <button onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification" className="text-ink-faint hover:text-ink">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
