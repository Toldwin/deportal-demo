import {
  AlertTriangle,
  Boxes,
  Clock3,
  Cpu,
  MemoryStick,
  RotateCw,
} from 'lucide-react'
import type { Component, EnvironmentStatus } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Progress } from '../ui/Progress'
import {
  clampPercent,
  cn,
  formatCpu,
  formatMemory,
} from '../../lib/format'
import {
  environmentLabel,
  environmentRatio,
  environmentTone,
} from '../../lib/status'

interface EnvironmentCardProps {
  component: Component
  environment: EnvironmentStatus
  onRestart: (environmentKey: EnvironmentStatus['key']) => void
}

export function EnvironmentCard({
  component,
  environment,
  onRestart,
}: EnvironmentCardProps) {
  const tone = environmentTone(environment)
  const issue = tone === 'rose'
  const progressing = environment.podState === 'Progressing'
  const cpuPercent = clampPercent(
    (environment.cpu.usage / Math.max(1, environment.cpu.limit)) * 100,
  )
  const memoryPercent = clampPercent(
    (environment.memory.usage / Math.max(1, environment.memory.limit)) * 100,
  )
  const ratio = environmentRatio(environment)

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-colors',
        issue
          ? 'border-rose-500/30 bg-rose-50/[0.08]'
          : tone === 'amber'
            ? 'border-amber-500/25 bg-amber-50/[0.05]'
            : 'hover:border-slate-300',
      )}
    >
      {issue && (
        <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-rose-500 via-rose-400 to-transparent" />
      )}
      <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded border font-mono text-[8px] font-semibold',
                issue
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-700'
                  : tone === 'amber'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-700'
                    : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700',
              )}
            >
              {environment.label.slice(0, 1)}
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-800">
              {environment.label}
            </span>
            <Badge tone={tone} dot>
              {environment.podState === 'Ready' ? 'Ready' : environment.podState}
            </Badge>
          </div>
          <p className="mt-1 font-mono text-[10px] text-slate-500">
            {environment.label === 'PROD' ? 'production' : environment.label.toLowerCase()} · ns-
            {component.name}-{environment.key}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs font-semibold text-slate-900">
            {environment.version}
          </p>
          <p className="mt-0.5 font-mono text-[8px] text-slate-500">
            {component.gitops.liveVersion === environment.version
              ? 'live = desired'
              : `live ${component.gitops.liveVersion}`}
          </p>
        </div>
      </div>

      <div className="space-y-3.5 p-4">
        <div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] text-slate-600">
              <Boxes className="h-3 w-3" />
              Pods
            </span>
            <span
              className={cn(
                'font-mono text-[10px]',
                issue
                  ? 'text-rose-700'
                  : tone === 'amber'
                    ? 'text-amber-700'
                    : 'text-emerald-700',
              )}
            >
              {environmentLabel(environment)}
            </span>
          </div>
          <div className="mt-1.5 flex gap-1" aria-hidden>
            {Array.from({ length: Math.max(environment.podsTotal, 1) }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  'h-1.5 flex-1 rounded-full',
                  index < environment.podsReady
                    ? issue
                      ? 'bg-rose-500/80'
                      : tone === 'amber'
                        ? 'bg-amber-500/80'
                        : 'bg-emerald-500/80'
                    : 'bg-slate-100',
                )}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1.5 text-slate-600">
              <Cpu className="h-3 w-3" />
              CPU
            </span>
            <span className="font-mono text-[9px] text-slate-700">
              {formatCpu(environment.cpu.usage)} / {formatCpu(environment.cpu.limit)}
            </span>
          </div>
          <Progress
            value={environment.cpu.usage}
            max={environment.cpu.limit}
            tone={cpuPercent > 85 ? 'amber' : 'cyan'}
            className="mt-1.5"
            label={`CPU ${environment.label}`}
          />
          <p className="mt-1 font-mono text-[8px] text-slate-500">
            request {formatCpu(environment.cpu.request)} · {cpuPercent}% limite
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1.5 text-slate-600">
              <MemoryStick className="h-3 w-3" />
              Mémoire
            </span>
            <span className="font-mono text-[9px] text-slate-700">
              {formatMemory(environment.memory.usage)} /{' '}
              {formatMemory(environment.memory.limit)}
            </span>
          </div>
          <Progress
            value={environment.memory.usage}
            max={environment.memory.limit}
            tone={memoryPercent > 85 ? 'amber' : 'indigo'}
            className="mt-1.5"
            label={`Mémoire ${environment.label}`}
          />
          <div className="mt-1 flex items-center justify-between font-mono text-[8px] text-slate-500">
            <span>request {formatMemory(environment.memory.request)}</span>
            <span
              className={cn(
                ratio > 2 ? 'text-amber-700' : 'text-slate-500',
              )}
              title="Ratio Memory Limit / Request"
            >
              ratio {ratio.toFixed(2)}
              {ratio > 2 ? ' · alerte' : ''}
            </span>
          </div>
        </div>

        <div
          className={cn(
            'rounded-lg border px-2.5 py-2',
            issue
              ? 'border-rose-500/20 bg-rose-500/[0.06]'
              : 'border-slate-200 bg-slate-50/50',
          )}
        >
          <p className="flex items-center gap-1 text-[8px] uppercase tracking-wider text-slate-500">
            {issue ? (
              <AlertTriangle className="h-2.5 w-2.5 text-rose-700" />
            ) : (
              <Clock3 className="h-2.5 w-2.5" />
            )}
            Dernier événement K8S
          </p>
          <p
            className={cn(
              'mt-1 line-clamp-2 text-[9px] leading-relaxed',
              issue ? 'text-rose-700' : 'text-slate-600',
            )}
          >
            {environment.lastEvent}
          </p>
          <p className="mt-1 font-mono text-[8px] text-slate-400">
            deploy · {environment.lastDeploy}
          </p>
        </div>

        <Button
          variant={issue ? 'danger' : 'secondary'}
          size="sm"
          className="w-full"
          loading={progressing}
          disabled={progressing}
          onClick={() => onRestart(environment.key)}
          icon={<RotateCw className="h-3.5 w-3.5" />}
        >
          {progressing ? 'Rollout en cours…' : 'Redémarrer le rollout'}
        </Button>
      </div>
    </Card>
  )
}
