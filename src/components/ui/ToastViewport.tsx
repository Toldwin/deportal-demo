import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  Info,
  X,
} from 'lucide-react'
import { usePortal } from '../../store/PortalProvider'
import type { ToastKind } from '../../types'
import { cn } from '../../lib/format'

const styles: Record<
  ToastKind,
  { icon: typeof Info; accent: string; ring: string }
> = {
  success: {
    icon: CheckCircle2,
    accent: 'text-emerald-700',
    ring: 'border-emerald-500/30 shadow-slate-900/10',
  },
  info: {
    icon: Info,
    accent: 'text-cyan-700',
    ring: 'border-cyan-500/30 shadow-slate-900/10',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'text-amber-700',
    ring: 'border-amber-500/30 shadow-slate-900/10',
  },
  error: {
    icon: CircleAlert,
    accent: 'text-rose-700',
    ring: 'border-rose-500/30 shadow-slate-900/10',
  },
}

export function ToastViewport() {
  const { toasts, dismissToast } = usePortal()

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const style = styles[toast.kind]
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto relative overflow-hidden rounded-xl border bg-white/95 p-3.5 shadow-2xl backdrop-blur animate-toast-in',
              style.ring,
            )}
          >
            <div className="flex items-start gap-3">
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', style.accent)} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
                {toast.description && (
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Fermer la notification"
                className="rounded p-0.5 text-slate-500 transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="toast-progress absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-cyan-400/80 to-indigo-400/40" />
          </div>
        )
      })}
    </div>
  )
}
