import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Building2,
  CheckCircle2,
  Gauge,
  GitBranch,
  Layers3,
  MonitorSmartphone,
  Plus,
  Search,
  ServerCog,
  ShieldAlert,
  SearchX,
  Sparkles,
  Users,
} from 'lucide-react'
import type { Component, ComponentType, CreateComponentInput } from '../types'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { ComponentCard } from '../components/components/ComponentCard'
import { CreateComponentModal } from '../components/components/CreateComponentModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Progress } from '../components/ui/Progress'
import {
  cn,
  ENV_LABELS,
  ENV_ORDER,
  healthTone,
} from '../lib/format'
import {
  countCves,
  environmentLabel,
  environmentTone,
  k8sTone,
} from '../lib/status'
import { getEnvironment } from '../lib/deploy'
import { HEALTH_TONE_NOTE } from '../lib/labels'

type TypeFilter = 'all' | ComponentType

export function ComponentsPage() {
  const {
    activeProject,
    activeComponentId,
    selectComponent,
    createComponent,
  } = usePortal()
  const navigate = useNavigate()
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Component | null>(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')

  useEffect(() => {
    setSelected(null)
    setCreateOpen(false)
    setSearch('')
    setTypeFilter('all')
  }, [activeProject.id])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return activeProject.components.filter((component) => {
      const matchesType = typeFilter === 'all' || component.type === typeFilter
      const matchesQuery =
        !query ||
        component.name.toLowerCase().includes(query) ||
        component.owner.toLowerCase().includes(query) ||
        component.stack.toLowerCase().includes(query)
      return matchesType && matchesQuery
    })
  }, [activeProject.components, search, typeFilter])

  const criticalCves = activeProject.components.reduce(
    (total, component) => total + countCves(component, 'Critique'),
    0,
  )
  const totalCves = activeProject.components.reduce(
    (total, component) => total + component.cves.length,
    0,
  )
  const openNc = activeProject.components.reduce(
    (total, component) =>
      total +
      component.nonConformities.filter((nc) => nc.actionState === 'open').length,
    0,
  )
  const avgHealth = activeProject.components.length
    ? Math.round(
        activeProject.components.reduce(
          (total, component) => total + component.healthScore,
          0,
        ) / activeProject.components.length,
      )
    : 100
  const drift = activeProject.components.filter(
    (component) => component.gitops.syncStatus !== 'Synced',
  ).length

  const handleSelect = (component: Component) => {
    selectComponent(activeProject.id, component.id)
    setSelected(component)
  }

  const handleCreate = (input: CreateComponentInput) => {
    createComponent(activeProject.id, input)
    setCreateOpen(false)
    setSearch('')
    setTypeFilter('all')
  }

  const selectedEnv = selected ? getEnvironment(selected, 'prod') : null

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="02 // Composants du Projet"
        title="Composants du Projet"
        description="Catalogue des services et interfaces du périmètre actif. Sélectionnez un composant pour alimenter le contexte global et déverrouiller son cockpit."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {activeProject.name}
            </Badge>
            <Badge
              tone={
                activeProject.criticality === 'Critique'
                  ? 'rose'
                  : activeProject.criticality === 'Standard'
                    ? 'cyan'
                    : 'slate'
              }
            >
              {activeProject.criticality}
            </Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              icon={<GitBranch className="h-4 w-4" />}
              onClick={() => navigate('/deployments')}
            >
              Déploiement GitOps
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateOpen(true)}
            >
              Créer un composant
            </Button>
          </>
        }
      />

      <Card className="mb-5 overflow-hidden">
        <div className="relative flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/15 to-indigo-500/10 text-cyan-700">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  {activeProject.displayName}
                </h2>
                <Badge tone="cyan" mono>
                  {activeProject.name}
                </Badge>
                <Badge tone="emerald" dot>
                  {activeProject.components.length * 4} env. observés
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
                {activeProject.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3 w-3" />
                  {activeProject.squad} · {activeProject.lead}
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers3 className="h-3 w-3" />
                  {activeProject.hostingZone}
                </span>
                <span className="flex items-center gap-1.5 font-mono">
                  <GitBranch className="h-3 w-3" />
                  {activeProject.repo}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-slate-500">
                Sync GitOps
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-800">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    drift > 0 ? 'bg-rose-500' : 'bg-emerald-500',
                  )}
                />
                {drift > 0 ? `${drift} en dérive` : 'Tout synchronisé'}
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate('/deployments')}
              icon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Ouvrir
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-3 sm:divide-y-0 lg:grid-cols-5">
          {[
            {
              label: 'Composants',
              value: activeProject.components.length,
              icon: Boxes,
              tone: 'text-cyan-700',
            },
            {
              label: 'Santé moyenne',
              value: `${avgHealth}/100`,
              icon: Gauge,
              tone:
                healthTone(avgHealth) === 'emerald'
                  ? 'text-emerald-700'
                  : healthTone(avgHealth) === 'amber'
                    ? 'text-amber-700'
                    : 'text-rose-700',
            },
            {
              label: 'CVE critiques',
              value: criticalCves,
              icon: ShieldAlert,
              tone: criticalCves > 0 ? 'text-rose-700' : 'text-emerald-700',
            },
            {
              label: 'Non-conformités',
              value: openNc,
              icon: BadgeCheck,
              tone: openNc > 0 ? 'text-amber-700' : 'text-emerald-700',
            },
            {
              label: 'En dérive',
              value: drift,
              icon: GitBranch,
              tone: drift > 0 ? 'text-rose-700' : 'text-emerald-700',
            },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="flex items-center gap-2.5 px-4 py-3">
                <Icon className={cn('h-3.5 w-3.5 shrink-0', stat.tone)} />
                <div>
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un composant, owner, stack..."
            aria-label="Rechercher un composant"
            className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15"
          />
        </div>
        <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
          {(
            [
              { key: 'all', label: 'Tous', icon: Boxes },
              { key: 'angular', label: 'Angular', icon: MonitorSmartphone },
              { key: 'spring', label: 'Spring Boot', icon: ServerCog },
            ] as Array<{ key: TypeFilter; label: string; icon: typeof Boxes }>
          ).map((filter) => {
            const Icon = filter.icon
            const count =
              filter.key === 'all'
                ? activeProject.components.length
                : activeProject.components.filter(
                    (component) => component.type === filter.key,
                  ).length
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setTypeFilter(filter.key)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                  typeFilter === filter.key
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70'
                    : 'text-slate-600 hover:text-slate-800',
                )}
              >
                <Icon className="h-3 w-3" />
                {filter.label}
                <span className="font-mono text-[9px] text-slate-500">{count}</span>
              </button>
            )
          })}
        </div>
        <span className="ml-auto font-mono text-[10px] text-slate-500">
          {filtered.length}/{activeProject.components.length} affichés
        </span>
      </div>

      {activeProject.components.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="Aucun composant dans ce projet"
          description="Le projet vient d’être provisionné. Créez votre premier composant depuis un Golden Template Angular ou Spring Boot."
          action={
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateOpen(true)}
            >
              Créer un composant
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Aucun composant ne correspond"
          description="Ajustez la recherche ou le filtre de type pour retrouver les composants du projet."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('')
                setTypeFilter('all')
              }}
            >
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((component) => (
            <ComponentCard
              key={component.id}
              component={component}
              active={component.id === activeComponentId}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3">
        <p className="flex items-center gap-2 text-[11px] text-slate-600">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          Les composants sont créés via les Golden Templates et suivis par la
          plateforme dès l’initialisation CI.
        </p>
        <Badge tone="violet" icon={<Sparkles className="h-3 w-3" />}>
          {totalCves} CVE au total
        </Badge>
      </div>

      <CreateComponentModal
        open={createOpen}
        project={activeProject}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="md"
        title="Composant sélectionné"
        description="Le contexte global du portail a été mis à jour. Le Cockpit Composant est désormais déverrouillé."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Rester sur cette page
            </Button>
            <Button
              variant="primary"
              icon={<Gauge className="h-4 w-4" />}
              onClick={() => {
                setSelected(null)
                navigate('/component-cockpit')
              }}
            >
              Ouvrir le Cockpit Composant
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </>
        }
      >
        {selected && selectedEnv && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-cyan-500/25 bg-cyan-600/[0.045] p-4">
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                  selected.type === 'angular'
                    ? 'border-cyan-500/30 bg-cyan-600/10 text-cyan-700'
                    : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700',
                )}
              >
                {selected.type === 'angular' ? (
                  <MonitorSmartphone className="h-5 w-5" />
                ) : (
                  <ServerCog className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    {selected.name}
                  </p>
                  <Badge tone={k8sTone(selected.k8sStatus)} dot>
                    {selected.k8sStatus}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  {selected.stack} · {selected.owner}
                </p>
                <p className="mt-1 font-mono text-[10px] text-cyan-700/80">
                  {activeProject.gitlabGroup}/{selected.name} · main@{selected.commit}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <p className="text-[9px] uppercase tracking-wider text-slate-500">
                  Version PROD
                </p>
                <p className="mt-1 font-mono text-xs text-slate-900">
                  {selectedEnv.version}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <p className="text-[9px] uppercase tracking-wider text-slate-500">
                  Santé
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Progress
                    value={selected.healthScore}
                    tone={healthTone(selected.healthScore)}
                    className="flex-1"
                    label={HEALTH_TONE_NOTE}
                  />
                  <span className="font-mono text-[10px] text-slate-700">
                    {selected.healthScore}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <p className="text-[9px] uppercase tracking-wider text-slate-500">
                  CVE critiques
                </p>
                <p
                  className={cn(
                    'mt-1 font-mono text-xs',
                    countCves(selected, 'Critique') > 0
                      ? 'text-rose-700'
                      : 'text-emerald-700',
                  )}
                >
                  {countCves(selected, 'Critique')}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                Environnements
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {ENV_ORDER.map((key) => {
                  const environment = getEnvironment(selected, key)
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white/60 px-2 py-1.5"
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          environmentTone(environment) === 'emerald'
                            ? 'bg-emerald-500'
                            : environmentTone(environment) === 'amber'
                              ? 'bg-amber-500'
                              : 'bg-rose-500',
                        )}
                      />
                      <span className="font-mono text-[9px] text-slate-500">
                        {ENV_LABELS[key]}
                      </span>
                      <span className="ml-auto font-mono text-[9px] text-slate-700">
                        {environment.version}
                      </span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                PROD · {environmentLabel(selectedEnv)} · sync{' '}
                <span className="text-slate-700">
                  {selected.gitops.syncStatus}
                </span>
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
