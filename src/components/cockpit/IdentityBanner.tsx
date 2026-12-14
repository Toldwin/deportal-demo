import {
  Activity,
  ArrowUpRight,
  BookOpen,
  GitBranch,
  ListChecks,
  MonitorSmartphone,
  ScrollText,
  ServerCog,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react'
import type { Component } from '../../types'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { Progress } from '../ui/Progress'
import { countCves, k8sTone } from '../../lib/status'
import { cn, healthTone } from '../../lib/format'
import type { ResourceKind } from './ResourcePreviewModal'

interface IdentityBannerProps {
  component: Component
  onOpenResource: (kind: ResourceKind) => void
}

const quickLinks: Array<{
  kind: ResourceKind
  label: string
  icon: typeof GitBranch
  tone: string
}> = [
  { kind: 'git', label: 'Dépôt Git (Code)', icon: GitBranch, tone: 'text-cyan-700' },
  { kind: 'ci', label: 'Pipeline CI/CD', icon: ListChecks, tone: 'text-emerald-700' },
  { kind: 'logs', label: 'Logs centralisés', icon: ScrollText, tone: 'text-amber-700' },
  { kind: 'metrics', label: 'Métriques APM', icon: Activity, tone: 'text-indigo-700' },
  { kind: 'docs', label: 'TechDocs / OpenAPI', icon: BookOpen, tone: 'text-violet-700' },
]

export function IdentityBanner({ component, onOpenResource }: IdentityBannerProps) {
  const isAngular = component.type === 'angular'
  const TypeIcon = isAngular ? MonitorSmartphone : ServerCog
  const criticalCves = countCves(component, 'Critique')
  const openNc = component.nonConformities.filter(
    (nc) => nc.actionState === 'open',
  ).length
  const health = healthTone(component.healthScore)

  return (
    <Card className="relative mb-5 overflow-hidden border-cyan-500/15">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-indigo-500/40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-600/[0.06] blur-3xl"
      />
      <div className="relative p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className={cn(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border shadow-glow-sm',
                isAngular
                  ? 'border-cyan-500/30 bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 text-cyan-700'
                  : 'border-indigo-500/30 bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 text-indigo-700',
              )}
            >
              <TypeIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-mono text-lg font-semibold tracking-tight text-slate-900">
                  {component.name}
                </h2>
                <Badge tone={isAngular ? 'cyan' : 'indigo'}>
                  {isAngular ? 'Angular 19' : 'Spring Boot 3.4'}
                </Badge>
                <Badge tone={k8sTone(component.k8sStatus)} dot>
                  K8S {component.k8sStatus}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {component.stack} · owner{' '}
                <span className="text-slate-700">{component.owner}</span>
              </p>
              <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-500">
                {component.description}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <GitBranch className="h-3 w-3" />
                  {component.branch}@{component.commit}
                </span>
                <span>version {component.version}</span>
                <span>build #{component.lastBuild}</span>
                <span>sync {component.gitops.syncStatus}</span>
              </div>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2 xl:w-80">
            <div className="rounded-lg border border-slate-200 bg-slate-50/55 px-3 py-2.5">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">Santé</p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={cn(
                    'font-mono text-sm font-semibold',
                    health === 'emerald'
                      ? 'text-emerald-700'
                      : health === 'amber'
                        ? 'text-amber-700'
                        : 'text-rose-700',
                  )}
                >
                  {component.healthScore}
                </span>
                <Progress
                  value={component.healthScore}
                  tone={health}
                  className="flex-1"
                  label="Santé du composant"
                />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/55 px-3 py-2.5">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">CVE crit.</p>
              <p
                className={cn(
                  'mt-1 flex items-center gap-1 font-mono text-sm font-semibold',
                  criticalCves > 0 ? 'text-rose-700' : 'text-emerald-700',
                )}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {criticalCves}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/55 px-3 py-2.5">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">Non-conf.</p>
              <p
                className={cn(
                  'mt-1 flex items-center gap-1 font-mono text-sm font-semibold',
                  openNc > 0 ? 'text-amber-700' : 'text-emerald-700',
                )}
              >
                <TriangleAlert className="h-3.5 w-3.5" />
                {openNc}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-200/80 pt-3">
          <p className="mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Liens rapides
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {quickLinks.map((link) => {
              const Icon = link.icon
              return (
                <button
                  key={link.kind}
                  type="button"
                  onClick={() => onOpenResource(link.kind)}
                  className="group flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/45 px-3 py-2.5 text-left transition hover:border-cyan-500/30 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                >
                  <Icon className={cn('h-4 w-4 shrink-0', link.tone)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] font-medium text-slate-700 group-hover:text-slate-900">
                      {link.label}
                    </span>
                    <span className="block truncate font-mono text-[8px] text-slate-500">
                      {link.kind === 'ci'
                        ? `Dernier build #${component.lastBuild}`
                        : link.kind === 'git'
                          ? `${component.branch} @ ${component.commit}`
                          : link.kind === 'logs'
                            ? 'Grafana / Loki'
                            : link.kind === 'metrics'
                              ? 'Prometheus'
                              : 'Contrat & doc'}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-slate-400 transition group-hover:text-cyan-700" />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </Card>
  )
}
