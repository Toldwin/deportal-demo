import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/format'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-cyan-600 text-white hover:bg-cyan-700 shadow-[0_6px_14px_-8px_rgba(8,145,178,0.45)] focus-visible:ring-cyan-500',
  secondary:
    'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-300 focus-visible:ring-slate-400',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100/70 hover:text-slate-900 focus-visible:ring-slate-500',
  danger:
    'bg-rose-500/15 text-rose-700 border border-rose-500/30 hover:bg-rose-500/25 focus-visible:ring-rose-400',
  success:
    'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 hover:bg-emerald-500/25 focus-visible:ring-emerald-400',
  outline:
    'bg-transparent text-slate-800 border border-slate-300 hover:border-cyan-500/50 hover:text-cyan-700 focus-visible:ring-cyan-500',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = 'secondary',
    size = 'md',
    loading = false,
    icon,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})
