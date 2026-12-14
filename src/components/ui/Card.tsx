import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/format'

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white shadow-card',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface SectionHeaderProps {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  right?: ReactNode
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  right,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-start sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-600/90">
            {eyebrow}
          </p>
        )}
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {description && (
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  )
}
