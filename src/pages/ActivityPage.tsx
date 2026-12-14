import { useMemo, useState } from 'react'
import {
  Boxes,
  ClipboardCheck,
  FolderKanban,
  GitBranch,
  MousePointerClick,
  Rocket,
  ShieldAlert,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Card, SectionHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import type { ActivityEvent, ActivityKind } from '../types'
import { cn, relativeTime, timeLabel } from '../lib/format'

interface KindMeta {
  label: string
  icon: LucideIcon
  chip: string
}

const KIND_META: Record<ActivityKind, KindMeta> = {
  rollout: {
    label: 'Rollout',
    icon: Rocket,
    chip: 'border-cyan-500/25 bg-cyan-600/10 text-cyan-700',
  },
  conformite: {
    label: 'Conformité',
    icon: ClipboardCheck,
    chip: 'border-amber-500/30 bg-amber-500/10 text-amber-700',
  },
  securite: {
    label: 'Sécurité',
    icon: ShieldAlert,
    chip: 'border-rose-500/25 bg-rose-600/10 text-rose-700',
  },
  gitops: {
    label: 'GitOps',
    icon: GitBranch,
    chip: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700',
  },
  projet: {
    label: 'Projet',
    icon: FolderKanban,
    chip: 'border-emerald-500/30 bg-emerald-600/10 text-emerald-700',
  },
  composant: {
    label: 'Composant',
    icon: Boxes,
    chip: 'border-violet-500/25 bg-violet-500/10 text-violet-700',
  },
}

function EventRow({
  event,
  projectLabel,
}: {
  event: ActivityEvent
  projectLabel?: string
}) {
  const meta = KIND_META[event.kind]
  const Icon = meta.icon

  return (
    <li className="flex items-start gap-3 px-5 py-4">
      <span
        title={meta.label}
        className={cn(
          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
          meta.chip,
        )}
      >
        <Icon className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <p className="text-sm font-medium text-slate-800">{event.title}</p>
          <div className="shrink-0 text-right">
            <p className="text-[11px] font-medium text-slate-600">
              {relativeTime(event.timestamp)}
            </p>
            <p className="font-mono text-[10px] text-slate-400">
              {timeLabel(event.timestamp)}
            </p>
          </div>
        </div>
        {event.detail && (
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {event.detail}
          </p>
        )}
        {(event.componentName || projectLabel) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {projectLabel && (
              <Badge tone="slate" mono title={projectLabel}>
                {projectLabel}
              </Badge>
            )}
            {event.componentName && (
              <Badge tone="cyan" mono>
                {event.componentName}
              </Badge>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

export function ActivityPage() {
  const { events, projects } = usePortal()
  const [projectFilter, setProjectFilter] = useState('')
  const [componentFilter, setComponentFilter] = useState('')

  const projectNames = useMemo(
    () =>
      Object.fromEntries(
        projects.map((project) => [project.id, project.displayName]),
      ),
    [projects],
  )

  const componentOptions = useMemo(
    () =>
      projects.flatMap((project) =>
        project.components.map((component) => ({
          name: component.name,
          projectId: project.id,
        })),
      ),
    [projects],
  )

  const visibleComponents = useMemo(
    () =>
      projectFilter
        ? componentOptions.filter((option) => option.projectId === projectFilter)
        : componentOptions,
    [componentOptions, projectFilter],
  )

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.timestamp - a.timestamp),
    [events],
  )

  const filteredEvents = useMemo(
    () =>
      sortedEvents.filter(
        (event) =>
          (!projectFilter || event.projectId === projectFilter) &&
          (!componentFilter || event.componentName === componentFilter),
      ),
    [sortedEvents, projectFilter, componentFilter],
  )

  const humanEvents = filteredEvents.filter((event) => event.origin === 'humain')
  const autoEvents = filteredEvents.filter(
    (event) => event.origin === 'automate',
  )

  const handleProjectChange = (value: string) => {
    setProjectFilter(value)
    setComponentFilter('')
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="07 // Journal des Changements"
        title="Activity — Journal des changements"
        description="Flux horodaté des mutations du portail : en haut les changements humains réalisés via l'IHM, ensuite les changements survenus de manière automatique dans le cluster et l'outillage."
        actions={
          <Badge tone="cyan" mono>
            {events.length} événements
          </Badge>
        }
      />

      <Card className="mb-6 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Projet
            </span>
            <select
              value={projectFilter}
              onChange={(event) => handleProjectChange(event.target.value)}
              className="w-52 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <option value="">Tous les projets</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.displayName} ({project.name})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Composant
            </span>
            <select
              value={componentFilter}
              onChange={(event) => setComponentFilter(event.target.value)}
              className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <option value="">Tous les composants</option>
              {visibleComponents.map((component) => (
                <option key={component.name} value={component.name}>
                  {component.name}
                </option>
              ))}
            </select>
          </label>

          <p className="ml-auto pb-2 font-mono text-[10px] text-slate-500">
            {filteredEvents.length} / {events.length} événements affichés
          </p>
        </div>
      </Card>

      <div className="space-y-6">
        <Card>
          <SectionHeader
            eyebrow="Section A · IHM portail développeur"
            title={
              <span className="flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-cyan-700" />
                Changements humains via l'IHM
              </span>
            }
            description="Actions réalisées par les équipes depuis le portail : rollouts redémarrés, MR de gouvernance et de sécurité, provisioning de projets et composants."
            right={
              <Badge tone="cyan">
                {humanEvents.length} événement{humanEvents.length > 1 ? 's' : ''}
              </Badge>
            }
          />
          {humanEvents.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {humanEvents.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  projectLabel={projectNames[event.projectId ?? '']}
                />
              ))}
            </ul>
          ) : (
            <div className="p-4">
              <EmptyState
                icon={MousePointerClick}
                title="Aucun changement humain sur ce périmètre"
                description="Les actions réalisées depuis l'IHM du portail (rollouts, MR, provisioning) apparaîtront ici dès qu'elles seront déclenchées."
              />
            </div>
          )}
        </Card>

        <Card>
          <SectionHeader
            eyebrow="Section B · Plateforme & outillage"
            title={
              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-indigo-700" />
                Changements automatiques
              </span>
            }
            description="Événements produits sans intervention humaine : synchronisations ArgoCD, mises à l'échelle HPA, pipelines CI/CD, scans de dépendances et dérives GitOps."
            right={
              <Badge tone="indigo">
                {autoEvents.length} événement{autoEvents.length > 1 ? 's' : ''}
              </Badge>
            }
          />
          {autoEvents.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {autoEvents.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  projectLabel={projectNames[event.projectId ?? '']}
                />
              ))}
            </ul>
          ) : (
            <div className="p-4">
              <EmptyState
                icon={Zap}
                title="Aucun changement automatique sur ce périmètre"
                description="Les événements du cluster (ArgoCD, HPA, pipelines CI/CD, scans) apparaîtront ici au fil de la démo."
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}