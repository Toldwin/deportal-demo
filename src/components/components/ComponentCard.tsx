import {
  Activity,
  ArrowRight,
  Boxes,
  CircleDot,
  GitBranch,
  GitCommitHorizontal,
  Loader2,
  MonitorSmartphone,
  ServerCog,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import type { Component } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Progress } from '../ui/Progress'
import {
  cn,
  ENV_LABELS,
  ENV_ORDER,
  healthTone,
} from '../../lib/format'
import {
  countCves,
  environmentDotClass,
  k8sTone,
} from '../../lib/status'
import { getEnvironment } from '../../lib/deploy'
import { HEALTH_TONE_NOTE } from '../../lib/labels'

interface ComponentCardProps {
  component: Component
  active: boolean
  onSelect: (component: Component) => void
}

const ringTones = {
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
  rose: 'text-rose-600',
}

export function ComponentCard({ component, active, onSelect }: ComponentCardProps) {
  const criticalCves = countCves(component, 'Critique')
  const tone = healthTone(component.healthScore)
  const isInitializing = component.initStatus === 'initializing'
  const isAngular = component.type === 'angular'
  const TypeIcon = isAngular ? MonitorSmartphone : ServerCog

  return (
    <Card
      className={cn(
        'group relative flex flex-col overflow-hidden transition-all duration-200',
        active
          ? 'border-cyan-500/40 bg-gradient-to-br from-cyan-500/[0.05] via-white/60 to-white/50 shadow-glow-sm'
          : 'hover:border-slate-300 hover:bg-slate-50',
      )}
    >
      {isInitializing && (
        <span className="absolute inset-x-0 top-0 h-0.5 animate-shimmer bg-[linear-gradient(90deg,transparent,#22d3ee,transparent)] bg-[length:200px_100%]" />
      )}
      {active && !isInitializing && (
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent" />
      )}

      <div className="flex items-start justify-between gap-3 p-5 pb-4">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
              isAngular
                ? 'border-cyan-500/25 bg-cyan-600/10 text-cyan-700'
                : 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700',
            )}
          >
            <TypeIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate font-mono text-sm font-semibold text-slate-900">
                {component.name}
              </h3>
              {active && (
                <Badge tone="cyan" dot>
                  Actif
                </Badge>
              )}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {component.stack} · {component.owner}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone={isAngular ? 'cyan' : 'indigo'}>
                {isAngular ? 'Angular' : 'Spring Boot'}
              </Badge>
              <Badge tone={k8sTone(component.k8sStatus)} dot mono>
                {isInitializing ? 'Initializing' : component.k8sStatus}
              </Badge>
            </div>
          </div>
        </div>

        <div
          className="relative flex h-12 w-12 shrink-0 items-center justify-center"
          title={HEALTH_TONE_NOTE}
          aria-label={`Score de santé ${component.healthScore} sur 100`}
        >
          <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-slate-200"
            />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${component.healthScore} 100`}
              className={cn('transition-all duration-700', ringTones[tone])}
            />
          </svg>
          <span
            className={cn(
              'absolute font-mono text-[11px] font-semibold',
              tone === 'emerald'
                ? 'text-emerald-700'
                : tone === 'amber'
                  ? 'text-amber-700'
                  : 'text-rose-700',
            )}
          >
            {component.healthScore}
          </span>
        </div>
      </div>

      <div className="px-5">
        <p className="line-clamp-1 text-[11px] text-slate-500">
          {component.description}
        </p>

        <div className="mt-3.5 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/45">
          <div className="px-3 py-2.5">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">Version</p>
            <p className="mt-0.5 font-mono text-xs font-medium text-slate-900">
              {component.version}
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">Branche</p>
            <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-[11px] text-slate-700">
              <GitBranch className="h-3 w-3 shrink-0 text-slate-500" />
              {component.branch}
              <span className="text-slate-400">@</span>
              <span className="text-cyan-700/90">{component.commit}</span>
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">CVE crit.</p>
            <p
              className={cn(
                'mt-0.5 flex items-center gap-1 font-mono text-xs font-medium',
                criticalCves > 0 ? 'text-rose-700' : 'text-emerald-700',
              )}
            >
              <ShieldAlert className="h-3 w-3" />
              {criticalCves}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ENV_ORDER.map((key) => {
            const environment = getEnvironment(component, key)
            return (
              <div
                key={key}
                className="flex items-center gap-1.5 rounded-md border border-slate-200/80 bg-white/40 px-2 py-1.5"
                title={`${environment.label} · ${environment.version} · ${environment.podsReady}/${environment.podsTotal} · ${environment.podState}`}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 shrink-0 rounded-full',
                    environmentDotClass(environment),
                  )}
                />
                <span className="font-mono text-[9px] text-slate-500">
                  {ENV_LABELS[key]}
                </span>
                <span className="ml-auto truncate font-mono text-[9px] text-slate-700">
                  {environment.version}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-[9px] text-slate-500">
              <span className="flex items-center gap-1">
                <Activity className="h-3 w-3" />
                Santé globale
              </span>
              <span className="font-mono">
                {component.healthScore}/100 · build #{component.lastBuild}
              </span>
            </div>
            <Progress
              value={component.healthScore}
              tone={tone}
              label={`Santé ${component.name}`}
            />
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
          <GitCommitHorizontal className="h-3 w-3" />
          main @ {component.commit}
        </span>
        {isInitializing ? (
          <Badge tone="amber" icon={<Loader2 className="h-3 w-3 animate-spin" />}>
            Initialisation CI...
          </Badge>
        ) : active ? (
          <div className="flex items-center gap-2">
            <Badge tone="cyan" icon={<CircleDot className="h-3 w-3" />}>
              Sélectionné
            </Badge>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onSelect(component)}
              icon={<Boxes className="h-3.5 w-3.5" />}
            >
              Ouvrir le cockpit
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="primary"
            onClick={() => onSelect(component)}
            icon={<Sparkles className="h-3.5 w-3.5" />}
          >
            Sélectionner ce composant
          </Button>
        )}
      </div>
    </Card>
  )
}
