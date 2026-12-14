import { cn, clampPercent } from '../../lib/format'

interface ProgressProps {
  value: number
  max?: number
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'indigo'
  className?: string
  label?: string
}

const tones = {
  cyan: 'from-cyan-600 to-cyan-400',
  emerald: 'from-emerald-600 to-emerald-400',
  amber: 'from-amber-500 to-amber-300',
  rose: 'from-rose-500 to-rose-400',
  indigo: 'from-indigo-500 to-indigo-400',
}

export function Progress({
  value,
  max = 100,
  tone = 'cyan',
  className,
  label,
}: ProgressProps) {
  const percent = clampPercent((value / Math.max(1, max)) * 100)
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-slate-100', className)}
    >
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r transition-all duration-500',
          tones[tone],
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
