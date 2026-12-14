import {
  Boxes,
  ChevronRight,
  FolderKanban,
  Gauge,
  GitBranch,
  History,
  Lock,
  Radar,
  RotateCcw,
  Server,
  ServerCog,
  ShieldAlert,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { usePortal } from '../../store/PortalProvider'
import { Badge } from '../ui/Badge'
import { Tooltip } from '../ui/Tooltip'
import { cn } from '../../lib/format'

interface NavItem {
  to: string
  number: string
  label: string
  short: string
  icon: LucideIcon
  locked: boolean
  lockTitle?: string
}

const navItems: NavItem[] = [
  {
    to: '/projects',
    number: '1',
    label: 'Création & Catalogue Projets',
    short: 'Projets',
    icon: FolderKanban,
    locked: false,
  },
  {
    to: '/components',
    number: '2',
    label: 'Composants du Projet',
    short: 'Composants',
    icon: Boxes,
    locked: false,
  },
  {
    to: '/component-cockpit',
    number: '3',
    label: 'Cockpit Composant',
    short: 'Cockpit',
    icon: Gauge,
    locked: true,
    lockTitle: 'Cockpit verrouillé',
  },
  {
    to: '/deployments',
    number: '4',
    label: 'Déploiement Unifié',
    short: 'GitOps',
    icon: GitBranch,
    locked: false,
  },
  {
    to: '/environments',
    number: '5',
    label: 'Environnements',
    short: 'Env.',
    icon: Server,
    locked: false,
  },
  {
    to: '/scoring',
    number: '6',
    label: 'Scoring Projet',
    short: 'Score.',
    icon: Radar,
    locked: false,
  },
  {
    to: '/activity',
    number: '7',
    label: 'Journal des Changements',
    short: 'Journal',
    icon: History,
    locked: false,
  },
]

const LOCK_MESSAGE =
  'Sélectionnez d’abord un composant dans l’onglet Composants'

export function Sidebar() {
  const {
    activeProject,
    activeComponent,
    pushToast,
    resetDemo,
    projects,
  } = usePortal()

  const handleLockedClick = (item: NavItem) => {
    pushToast({
      kind: 'warning',
      title: item.lockTitle ?? 'Section verrouillée',
      description: LOCK_MESSAGE,
    })
  }

  return (
    <>
      <nav
        aria-label="Navigation mobile"
        className="flex gap-1.5 overflow-x-auto border-b border-slate-200/80 bg-white/85 px-2 py-2 lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const locked = item.locked && !activeComponent
          if (locked) {
            return (
              <button
                key={item.to}
                type="button"
                aria-disabled="true"
                onClick={() => handleLockedClick(item)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/60 px-2.5 py-1.5 text-[11px] text-slate-500 opacity-70"
                title={LOCK_MESSAGE}
              >
                <Lock className="h-3 w-3" />
                {item.short}
              </button>
            )
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition',
                  isActive
                    ? 'border-cyan-500/30 bg-cyan-600/10 text-cyan-800'
                    : 'border-slate-200/60 text-slate-600 hover:text-slate-800',
                )
              }
            >
              <Icon className="h-3.5 w-3.5" />
              {item.short}
            </NavLink>
          )
        })}
        <button
          type="button"
          onClick={resetDemo}
          aria-label="Réinitialiser la démo"
          className="ml-auto shrink-0 rounded-lg border border-slate-200/60 px-2 py-1.5 text-slate-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </nav>

      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="border-b border-slate-200/70 p-4">
          <p className="mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Périmètre actif
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {activeProject.displayName}
                </p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                  {activeProject.gitlabGroup}
                </p>
              </div>
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-600/70" />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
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
              <Badge tone="slate" mono>
                {activeProject.components.length} comp.
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Parcours plateforme
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const locked = item.locked && !activeComponent

              if (locked) {
                return (
                  <li key={item.to}>
                    <Tooltip label={LOCK_MESSAGE} side="right" className="w-full">
                      <button
                        type="button"
                        aria-disabled="true"
                        onClick={() => handleLockedClick(item)}
                        className="group flex w-full cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-xs text-slate-500 opacity-65 transition hover:bg-slate-100"
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded border border-slate-300/80 font-mono text-[9px] text-slate-500">
                          {item.number}
                        </span>
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600/70" />
                      </button>
                    </Tooltip>
                  </li>
                )
              }

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-xs transition-all',
                        isActive
                          ? 'border border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-transparent font-medium text-cyan-800 shadow-[inset_2px_0_0_0_rgba(34,211,238,0.8)]'
                          : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-800',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded border font-mono text-[9px]',
                            isActive
                              ? 'border-cyan-400/40 bg-cyan-600/10 text-cyan-700'
                              : 'border-slate-300/80 text-slate-500 group-hover:text-slate-600',
                          )}
                        >
                          {item.number}
                        </span>
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.locked && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            title="Déverrouillé"
                          />
                        )}
                        {isActive && <ChevronRight className="h-3 w-3 shrink-0" />}
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>

          <div className="mt-6 rounded-lg border border-slate-200/80 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <ServerCog className="h-3.5 w-3.5 text-indigo-700" />
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                Cluster PFSv2
              </p>
            </div>
            <div className="mt-2.5 space-y-1.5 font-mono text-[10px] text-slate-500">
              <div className="flex items-center justify-between">
                <span>api</span>
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="h-1 w-1 rounded-full bg-emerald-500" />
                  Ready
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>version</span>
                <span className="text-slate-600">v1.31.4</span>
              </div>
              <div className="flex items-center justify-between">
                <span>namespaces</span>
                <span className="text-slate-600">
                  {projects.length * 4} actifs
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200/70 p-3">
          <div className="mb-2 flex items-center gap-2 rounded-lg border border-amber-500/15 bg-amber-500/[0.04] px-2.5 py-2">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-700" />
            <p className="text-[10px] leading-snug text-slate-600">
              Prototype front-end · données mockées en mémoire
            </p>
          </div>
          <button
            type="button"
            onClick={resetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-2 py-2 text-[11px] text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser la démo
          </button>
        </div>
      </aside>
    </>
  )
}
