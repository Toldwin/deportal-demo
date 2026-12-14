import {
  Boxes,
  ChevronDown,
  CircleDot,
  CloudCog,
  Command,
  Lock,
  Server,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { usePortal } from '../../store/PortalProvider'
import { Badge } from '../ui/Badge'
import { Tooltip } from '../ui/Tooltip'
import { cn } from '../../lib/format'

export function TopBar() {
  const {
    projects,
    activeProject,
    activeComponent,
    selectProject,
    clearActiveComponent,
    pushToast,
  } = usePortal()
  const location = useLocation()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-3 sm:gap-4 sm:px-5">
        <Link
          to="/projects"
          className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          aria-label="DevPortal v1.0 — Platform Engineering — accueil"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 shadow-glow-sm">
            <Command className="h-4 w-4 text-cyan-700" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <span className="hidden sm:block">
            <span className="block text-[13px] font-semibold tracking-tight text-slate-900">
              DevPortal
              <span className="ml-1.5 font-mono text-[11px] font-normal text-slate-500">
                v1.0
              </span>
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-600/80">
              // Platform Engineering
            </span>
          </span>
        </Link>

        <div className="mx-1 hidden h-7 w-px bg-slate-100 md:block" />

        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Projet
          </span>
          <div className="relative">
            <select
              aria-label="Sélectionner le projet actif"
              value={activeProject.id}
              onChange={(event) => selectProject(event.target.value)}
              className="h-9 cursor-pointer appearance-none rounded-lg border border-slate-300/80 bg-white py-0 pl-3 pr-8 font-mono text-xs font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name.toUpperCase()}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1 md:flex-none">
          <div
            className={cn(
              'flex h-9 max-w-full items-center gap-2 rounded-lg border px-2.5 md:ml-2',
              activeComponent
                ? 'border-cyan-500/25 bg-cyan-600/[0.07]'
                : 'border-dashed border-slate-300 bg-white/40',
            )}
          >
            <Boxes
              className={cn(
                'h-3.5 w-3.5 shrink-0',
                activeComponent ? 'text-cyan-700' : 'text-slate-500',
              )}
            />
            <div className="min-w-0">
              <span className="hidden font-mono text-[9px] uppercase tracking-wider text-slate-500 lg:block">
                Composant actif
              </span>
              {activeComponent ? (
                <Link
                  to="/component-cockpit"
                  className="block truncate font-mono text-[11px] font-medium text-cyan-800 hover:text-slate-900 hover:underline"
                  title="Ouvrir le Cockpit Composant"
                >
                  {activeComponent.name}
                </Link>
              ) : (
                <span className="block truncate text-[11px] text-slate-600">
                  <span className="hidden sm:inline">Aucun composant sélectionné</span>
                  <span className="sm:hidden">Aucun composant</span>
                </span>
              )}
            </div>
            {activeComponent ? (
              <button
                type="button"
                onClick={clearActiveComponent}
                aria-label="Désélectionner le composant actif"
                className="ml-0.5 rounded p-0.5 text-cyan-700/70 transition hover:bg-cyan-600/15 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                to="/components"
                onClick={() =>
                  pushToast({
                    kind: 'info',
                    title: 'Sélection d’un composant',
                    description: 'Choisissez un composant dans le catalogue du projet.',
                  })
                }
                className="hidden rounded-md border border-slate-300 px-1.5 py-0.5 text-[10px] text-slate-600 transition hover:border-cyan-500/40 hover:text-cyan-700 sm:block"
              >
                Choisir
              </Link>
            )}
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1.5 lg:flex">
            <Server className="h-3.5 w-3.5 text-emerald-700" />
            <span className="font-mono text-[10px] text-emerald-700">
              PFSv2 · Toulouse
            </span>
            <CircleDot className="h-3 w-3 animate-pulse-soft text-emerald-600" />
          </span>
          <Tooltip label="Cluster cible : PFSv2 Toulouse — API K8S opérationnelle" side="bottom">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-emerald-700 lg:hidden">
              <Server className="h-4 w-4" />
            </span>
          </Tooltip>
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 xl:flex">
            <CloudCog className="h-3.5 w-3.5 text-indigo-700" />
            <span className="text-[10px] text-slate-600">Platform demo</span>
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/15 font-mono text-[11px] font-semibold text-indigo-700"
            title="Utilisateur de démonstration"
          >
            PL
          </div>
        </div>
      </div>

      <div className="flex h-10 items-center gap-2 border-t border-slate-200/60 px-3 md:hidden">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Projet
        </span>
        <select
          aria-label="Sélectionner le projet actif"
          value={activeProject.id}
          onChange={(event) => selectProject(event.target.value)}
          className="h-7 flex-1 appearance-none rounded-md border border-slate-300 bg-white px-2 font-mono text-[11px] text-slate-900 outline-none focus:border-cyan-500/60"
        >
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <Badge tone="emerald" mono dot className="shrink-0">
          PFSv2
        </Badge>
        {location.pathname === '/component-cockpit' && !activeComponent && (
          <Lock className="h-3.5 w-3.5 text-amber-700" aria-label="Cockpit verrouillé" />
        )}
      </div>
    </header>
  )
}
