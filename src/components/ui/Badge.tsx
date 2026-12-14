import type { ReactNode } from 'react'
import { cn } from '../../lib/format'

export type BadgeTone =
  | 'cyan'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'violet'

const tones: Record<BadgeTone, string> = {
  cyan: 'bg-cyan-600/10 text-cyan-700 border-cyan-500/25',
  indigo: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-700 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-700 border-rose-500/25',
  slate: 'bg-slate-100/60 text-slate-700 border-slate-300/70',
  violet: 'bg-violet-500/10 text-violet-700 border-violet-500/25',
}

const dotTones: Record<BadgeTone, string> = {
  cyan: 'bg-cyan-600',
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-400',
  violet: 'bg-violet-500',
}

interface BadgeProps {
  tone?: BadgeTone
  mono?: boolean
  dot?: boolean
  icon?: ReactNode
  children: ReactNode
  className?: string
  title?: string
}

export function Badge({
  tone = 'slate',
  mono = false,
  dot = false,
  icon,
  children,
  className,
  title,
}: BadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        mono && 'font-mono tracking-tight',
        tones[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden
          className={cn('h-1.5 w-1.5 rounded-full', dotTones[tone])}
        />
      )}
      {icon}
      {children}
    </span>
  )
}
