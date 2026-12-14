import {
  Activity,
  ArrowRight,
  Boxes,
  CheckCircle2,
  FolderGit2,
  GitBranch,
  Layers3,
  MapPin,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { HEALTH_TONE_NOTE } from '../../lib/labels'
import { cn, healthTone } from '../../lib/format'

interface ProjectCardProps {
  project: Project
  active: boolean
  onActivate: (projectId: string) => void
}

export function ProjectCard({ project, active, onActivate }: ProjectCardProps) {
  const criticalCves = project.components.reduce(
    (total, component) =>
      total +
      component.cves.filter((cve) => cve.severity === 'Critique').length,
    0,
  )
  const openNc = project.components.reduce(
    (total, component) =>
      total +
      component.nonConformities.filter((nc) => nc.actionState === 'open').length,
    0,
  )
  const avgHealth = project.components.length
    ? Math.round(
        project.components.reduce(
          (total, component) => total + component.healthScore,
          0,
        ) / project.components.length,
      )
    : 100
  const tone = healthTone(avgHealth)
  const totalPods = project.components.reduce(
    (total, component) =>
      total +
      component.environments
        .filter((environment) => environment.key === 'prod')
        .reduce((sum, environment) => sum + environment.podsTotal, 0),
    0,
  )

  return (
    <Card
      className={cn(
        'group relative flex flex-col overflow-hidden transition-all duration-200',
        active
          ? 'border-cyan-500/40 bg-gradient-to-br from-cyan-500/[0.055] via-white/60 to-white/50 shadow-glow-sm'
          : 'hover:border-slate-300 hover:bg-slate-50',
      )}
    >
      {active && (
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent" />
      )}
      <div className="flex items-start justify-between gap-3 p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
              active
                ? 'border-cyan-400/30 bg-cyan-600/10 text-cyan-700'
                : 'border-slate-300 bg-slate-100/60 text-slate-700',
            )}
          >
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {project.displayName}
              </h3>
              {active && (
                <Badge tone="cyan" dot>
                  Actif
                </Badge>
              )}
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500">
              {project.name}
            </p>
          </div>
        </div>
        <Badge
          tone={
            project.criticality === 'Critique'
              ? 'rose'
              : project.criticality === 'Standard'
                ? 'cyan'
                : 'slate'
          }
          dot
        >
          {project.criticality}
        </Badge>
      </div>

      <div className="px-5">
        <p className="line-clamp-2 min-h-10 text-xs leading-relaxed text-slate-600">
          {project.description}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11px]">
          <div className="flex items-center gap-2 text-slate-600">
            <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{project.squad}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{project.hostingZone.replace('Zone ', '')}</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500">
            <GitBranch className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{project.repo}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Layers3 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{project.lead}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/50">
          <div className="px-3 py-2.5">
            <p className="font-mono text-lg font-semibold text-slate-900">
              {project.components.length}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-slate-500">
              Composants
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p
              className={cn(
                'font-mono text-lg font-semibold',
                tone === 'emerald'
                  ? 'text-emerald-700'
                  : tone === 'amber'
                    ? 'text-amber-700'
                    : 'text-rose-700',
              )}
              title={HEALTH_TONE_NOTE}
            >
              {avgHealth}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-slate-500">Santé</p>
          </div>
          <div className="px-3 py-2.5">
            <p
              className={cn(
                'font-mono text-lg font-semibold',
                criticalCves > 0 ? 'text-rose-700' : 'text-emerald-700',
              )}
            >
              {criticalCves}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-slate-500">CVE crit.</p>
          </div>
          <div className="px-3 py-2.5">
            <p className="font-mono text-lg font-semibold text-slate-800">
              {totalPods}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-slate-500">
              Pods PROD
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="slate" icon={<Activity className="h-3 w-3" />}>
            {project.components.length * 4} environnements
          </Badge>
          {openNc > 0 ? (
            <Badge tone="amber" icon={<ShieldAlert className="h-3 w-3" />}>
              {openNc} non-conformité{openNc > 1 ? 's' : ''}
            </Badge>
          ) : (
            <Badge tone="emerald" icon={<CheckCircle2 className="h-3 w-3" />}>
              Gouvernance OK
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5">
        <span className="font-mono text-[10px] text-slate-500">
          {project.components.length > 0
            ? `${project.components.length} dépôts · ${project.components.length * 4} ns`
            : 'Aucun composant'}
        </span>
        {active ? (
          <Link
            to="/components"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 transition hover:border-cyan-500/40 hover:text-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            Voir les composants
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Button
            size="sm"
            variant="primary"
            onClick={() => onActivate(project.id)}
            icon={<Boxes className="h-3.5 w-3.5" />}
          >
            Activer ce projet
          </Button>
        )}
      </div>
    </Card>
  )
}
