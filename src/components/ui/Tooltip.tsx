import type { ReactNode } from 'react'
import { cn } from '../../lib/format'

interface TooltipProps {
  label: ReactNode
  children: ReactNode
  side?: 'top' | 'right' | 'bottom'
  className?: string
}

export function Tooltip({ label, children, side = 'right', className }: TooltipProps) {
  const positions = {
    top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
    right: 'left-full top-1/2 ml-3 -translate-y-1/2',
    bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
  }
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 w-max max-w-56 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-[11px] font-normal leading-relaxed text-slate-200 opacity-0 shadow-xl shadow-slate-900/20 transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100',
          positions[side],
        )}
      >
        {label}
      </span>
    </span>
  )
}
