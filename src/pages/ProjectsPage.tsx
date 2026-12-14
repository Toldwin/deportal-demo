import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Boxes,
  Building2,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import type { CreateProjectInput, Project } from '../types'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { ProjectCard } from '../components/projects/ProjectCard'
import { ProjectForm } from '../components/projects/ProjectForm'
import { ProvisioningTimeline } from '../components/projects/ProvisioningTimeline'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../lib/format'

export function ProjectsPage() {
  const {
    projects,
    activeProjectId,
    selectProject,
    createProject,
  } = usePortal()
  const navigate = useNavigate()
  const [showForm, setShowForm] = useState(false)
  const [pendingInput, setPendingInput] = useState<CreateProjectInput | null>(null)
  const [timelineOpen, setTimelineOpen] = useState(false)
  const [createdProject, setCreatedProject] = useState<Project | null>(null)
  const createdRef = useRef(false)
  const formRef = useRef<HTMLDivElement>(null)

  const totalComponents = projects.reduce(
    (total, project) => total + project.components.length,
    0,
  )
  const criticalCves = projects.reduce(
    (total, project) =>
      total +
      project.components.reduce(
        (componentTotal, component) =>
          componentTotal +
          component.cves.filter((cve) => cve.severity === 'Critique').length,
        0,
      ),
    0,
  )
  const openNc = projects.reduce(
    (total, project) =>
      total +
      project.components.reduce(
        (componentTotal, component) =>
          componentTotal +
          component.nonConformities.filter((nc) => nc.actionState === 'open').length,
        0,
      ),
    0,
  )
  const compliantComponents = projects.reduce(
    (total, project) =>
      total +
      project.components.filter(
        (component) =>
          component.nonConformities.filter((nc) => nc.actionState === 'open')
            .length === 0,
      ).length,
    0,
  )
  const conformance = totalComponents
    ? Math.round((compliantComponents / totalComponents) * 100)
    : 100

  useEffect(() => {
    if (!showForm) return
    const timer = window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [showForm])

  const handleFormSubmit = (input: CreateProjectInput) => {
    createdRef.current = false
    setCreatedProject(null)
    setPendingInput(input)
    setTimelineOpen(true)
  }

  const handleProvisionComplete = useCallback(() => {
    if (!pendingInput || createdRef.current) return
    createdRef.current = true
    const project = createProject(pendingInput)
    setCreatedProject(project)
  }, [createProject, pendingInput])

  const closeTimeline = () => {
    setTimelineOpen(false)
    if (createdProject) {
      setShowForm(false)
      setPendingInput(null)
    }
  }

  const openComponents = () => {
    setTimelineOpen(false)
    setShowForm(false)
    setPendingInput(null)
    navigate('/components')
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="01 // Catalogue & Golden Paths"
        title="Création & Catalogue Projets"
        description="Activez un périmètre existant ou provisionnez un nouveau projet via un Golden Path : dépôts, namespaces, secrets et observabilité sont générés ensemble."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {projects.length} projets
            </Badge>
            <Badge tone="slate" mono>
              PFSv2 · Toulouse
            </Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() =>
                document
                  .getElementById('projects-grid')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              Explorer le catalogue
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setShowForm((current) => !current)}
            >
              {showForm ? 'Masquer le formulaire' : 'Nouveau Projet'}
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: 'Projets actifs',
            value: projects.length,
            hint: 'périmètres disponibles',
            icon: Building2,
            tone: 'text-cyan-700',
            bg: 'bg-cyan-600/10 border-cyan-500/20',
          },
          {
            label: 'Composants',
            value: totalComponents,
            hint: '5 Golden Templates',
            icon: Boxes,
            tone: 'text-indigo-700',
            bg: 'bg-indigo-500/10 border-indigo-500/20',
          },
          {
            label: 'CVE critiques',
            value: criticalCves,
            hint: criticalCves > 0 ? 'action requise' : 'aucune',
            icon: ShieldAlert,
            tone: criticalCves > 0 ? 'text-rose-700' : 'text-emerald-700',
            bg:
              criticalCves > 0
                ? 'bg-rose-500/10 border-rose-500/20'
                : 'bg-emerald-500/10 border-emerald-500/20',
          },
          {
            label: 'Conformité',
            value: `${conformance}%`,
            hint: `${openNc} non-conformité${openNc > 1 ? 's' : ''} ouverte${openNc > 1 ? 's' : ''}`,
            icon: BadgeCheck,
            tone: conformance >= 90 ? 'text-emerald-700' : 'text-amber-700',
            bg:
              conformance >= 90
                ? 'bg-emerald-500/10 border-emerald-500/20'
                : 'bg-amber-500/10 border-amber-500/20',
          },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="flex items-center gap-3 p-4">
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                  stat.bg,
                  stat.tone,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-lg font-semibold leading-tight text-slate-900">
                  {stat.value}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="truncate text-[9px] text-slate-500">{stat.hint}</p>
              </div>
            </Card>
          )
        })}
      </div>

      {showForm && (
        <div ref={formRef} className="mb-6 scroll-mt-24">
          <ProjectForm
            onSubmit={handleFormSubmit}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <div id="projects-grid" className="scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              Catalogue
            </p>
            <h2 className="mt-0.5 text-sm font-semibold text-slate-800">
              Projets de la plateforme
            </h2>
          </div>
          <p className="text-[11px] text-slate-500">
            Sélectionnez un projet pour alimenter le contexte global du portail.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              active={project.id === activeProjectId}
              onActivate={selectProject}
            />
          ))}
          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="group flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white p-6 text-center transition hover:border-cyan-500/40 hover:bg-cyan-600/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-600 transition group-hover:border-cyan-500/30 group-hover:text-cyan-700">
                <Plus className="h-5 w-5" />
              </span>
              <span className="mt-3 text-sm font-semibold text-slate-800">
                Provisionner un nouveau projet
              </span>
              <span className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Un parcours guidé en 2 minutes pour créer dépôts, environnements
                et guardrails.
              </span>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] text-cyan-600/80">
                <Sparkles className="h-3 w-3" />
                Golden Path v2
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3">
        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
        <p className="text-[11px] text-slate-600">
          Tous les projets sont observés par la plateforme à{' '}
          <span className="font-mono text-slate-700">09:42</span> — les statuts
          affichés proviennent de données de démonstration.
        </p>
        <span className="ml-auto">
          <Badge tone="emerald" mono dot>
            cluster healthy
          </Badge>
        </span>
      </div>

      <ProvisioningTimeline
        open={timelineOpen}
        input={pendingInput}
        onComplete={handleProvisionComplete}
        onClose={closeTimeline}
        onOpenComponents={openComponents}
      />
    </div>
  )
}
