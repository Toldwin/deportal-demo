import { useNavigate } from 'react-router-dom'
import {
  ExternalLink,
  Layers,
  Leaf,
  Plug,
  Radar,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeader } from '../components/ui/Card'
import { RadarChart } from '../components/scoring/RadarChart'
import { cn } from '../lib/format'
import {
  computeProjectScoring,
  formatScore,
  scoringVerdict,
  type ScoringAxisId,
} from '../lib/scoring'

interface AxisMeta {
  label: string
  shortLabel: string
  description: string
  icon: LucideIcon
  mcpNote: string
}

const AXIS_META: Record<ScoringAxisId, AxisMeta> = {
  obsolescence: {
    label: 'Obsolescence & Sécurité',
    shortLabel: 'Obsolescence',
    description:
      "Fraîcheur des dépendances et exposition connue : CVE applicatives et images de base, bump de correctifs ouverts, versions de runtime en fin de vie.",
    icon: ShieldAlert,
    mcpNote:
      'Scan Trivy / NVD branché pour le relevé continu des vulnérabilités des images de base et des dépendances transitives.',
  },
  modularite: {
    label: 'Modularité & Architecture',
    shortLabel: 'Modularité',
    description:
      "Découpage du projet en composants cohésifs : golden templates homogènes, séparation IHM / API, absence de couplage inter-domaines.",
    icon: Layers,
    mcpNote:
      "MCP d'analyse statique du graphe d'imports (cycles, LCOM) calculé sur les dépôts GitLab des composants.",
  },
  robustesse: {
    label: 'Robustesse & Conformité',
    shortLabel: 'Robustesse',
    description:
      "Tenue en runtime et respect des règles de gouvernance : non-conformités relevé par le portail, santé des pods sur les quatre environnements.",
    icon: ShieldCheck,
    mcpNote:
      "SonarQube branché pour la dette technique, la couverture de tests et le suivi des incidents on-call.",
  },
  industrialisation: {
    label: 'Industrialisation & DevSecOps',
    shortLabel: 'Industrialisation',
    description:
      "Niveau d'automatisation GitOps : synchronisation ArgoCD, dérives live/désiré, fraîcheur des charts et qualité des pipelines CI.",
    icon: Workflow,
    mcpNote:
      "MCP de pipelines GitLab pour le taux de succès CI/CD, les MR mergées et les métriques DORA par composant.",
  },
  velocite: {
    label: 'Compétences & Vélocité',
    shortLabel: 'Vélocité',
    description:
      "Capacité de l'équipe à livrer : contributeurs actifs sur le contexte, vélocité du squad et métriques DORA observées.",
    icon: Users,
    mcpNote:
      "MCP de vélocité squad (points / sprint) et suivi des blocages longue durée issues du backlog.",
  },
  efficacite: {
    label: 'Efficience & Sobriété',
    shortLabel: 'Sobriété',
    description:
      "Sobriété des dimensions Kubernetes : consommation mémoire vs requests, ratio limit/request et coût FinOps des namespaces.",
    icon: Leaf,
    mcpNote:
      "Kubecost branché pour le coût réel par namespace et les suggestions de rightsizing par workload.",
  },
}

function scoreTone(score: number): 'emerald' | 'amber' | 'rose' {
  if (score >= 4) return 'emerald'
  if (score >= 3) return 'amber'
  return 'rose'
}

const barTones = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
} as const

function ScoreBar({ score }: { score: number }) {
  return (
    <div
      className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"
      role="img"
      aria-label={`Score ${score} sur 5`}
    >
      <div
        className={cn('h-full rounded-full transition-all', barTones[scoreTone(score)])}
        style={{ width: `${(score / 5) * 100}%` }}
      />
    </div>
  )
}

function EvidenceRow({ text, source }: { text: string; source: 'portail' | 'mcp' }) {
  const isMcp = source === 'mcp'
  return (
    <li className="flex items-start gap-2">
      <span
        title={isMcp ? 'Information à définir via sources MCP' : 'Dérivé du contexte projet'}
        className={cn(
          'mt-0.5 inline-flex shrink-0 items-center rounded border px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-wider',
          isMcp
            ? 'border-violet-500/25 bg-violet-500/[0.06] text-violet-700'
            : 'border-cyan-500/25 bg-cyan-600/[0.05] text-cyan-700',
        )}
      >
        {isMcp ? 'MCP' : 'Portail'}
      </span>
      <p className="min-w-0 text-[11px] leading-relaxed text-slate-600">{text}</p>
    </li>
  )
}

export function ScoringPage() {
  const { activeProject, pushToast } = usePortal()
  const navigate = useNavigate()

  const scoring = computeProjectScoring(activeProject)
  const hasComponents = activeProject.components.length > 0

  if (!hasComponents) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow="06 // Scoring Projet"
          title="Scoring Projet"
          description="Notation de la maturité du projet sur six axes — portée par le projet actif, pas par un composant."
        />
        <Card className="overflow-hidden">
          <div className="relative flex flex-col items-center px-6 py-14 text-center">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
            <Radar className="h-7 w-7 text-slate-400" />
            <h2 className="mt-5 text-base font-semibold text-slate-900">
              Aucun composant dans ce projet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Le scoring agrège les composants du projet actif (CVE, non-conformités,
              GitOps, dimensions). Créez ou sélectionnez un projet avec au moins un
              composant.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                onClick={() => navigate('/projects')}
                icon={<Radar className="h-4 w-4" />}
              >
                Choisir un projet
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  const overallTone = scoringVerdict(scoring.overall) === 'Cible atteinte'
    ? 'emerald'
    : scoringVerdict(scoring.overall) === 'À consolider'
      ? 'amber'
      : 'rose'

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="06 // Scoring Projet"
        title="Scoring Projet"
        description="Maturité du projet actif notée de 1 à 5 sur six axes — CVE, non-conformités, GitOps et sobriété y sont agrégés à l'affichage depuis le contexte projet."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {activeProject.name}
            </Badge>
            <Badge tone="slate" mono>
              6 axes de maturité
            </Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              icon={<RefreshCw className="h-4 w-4" />}
              onClick={() =>
                pushToast({
                  kind: 'success',
                  title: 'Scoring recalculé',
                  description:
                    'Contexte projet et sources MCP simulées interrogés à l’instant.',
                })
              }
            >
              Rafraîchir
            </Button>
            <Button
              variant="ghost"
              icon={<Radar className="h-4 w-4" />}
              onClick={() => navigate('/projects')}
            >
              Catalogue projets
            </Button>
          </>
        }
      />

      {/* Section A — radar + synthèse */}
      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section A · Vue radar"
          title="Six axes de maturité, notés de 1 à 5"
          description="Chaque axe est calculé depuis les données du portail ; les items marqués « MCP » seront alimentés par des serveurs MCP branchés plus tard."
          right={
            <Badge tone={overallTone} dot>
              Indice global {formatScore(scoring.overall)} / 5 ·{' '}
              {scoringVerdict(scoring.overall)}
            </Badge>
          }
        />
        <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:p-6">
          <div className="flex items-center justify-center">
            <RadarChart
              axes={scoring.axes.map((axis) => ({
                label: AXIS_META[axis.id].shortLabel,
                score: axis.score,
              }))}
              className="w-full max-w-[420px]"
            />
          </div>

          <aside className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Indice global
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold text-slate-900">
                  {formatScore(scoring.overall)}
                </span>
                <span className="font-mono text-xs text-slate-400">/ 5</span>
              </div>
              <Badge tone={overallTone} dot className="mt-2.5">
                {scoringVerdict(scoring.overall)}
              </Badge>
            </div>

            <ul className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5">
              {scoring.axes.map((axis) => (
                <li key={axis.id} className="flex items-center gap-3" title={AXIS_META[axis.id].label}>
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-600">
                    {AXIS_META[axis.id].shortLabel}
                  </span>
                  <ScoreBar score={axis.score} />
                  <span className="w-9 shrink-0 text-right font-mono text-[10px] text-slate-500">
                    {formatScore(axis.score)}/5
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Card>

      {/* Section B — détail par axe */}
      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section B · Détail par axe"
          title="Preuves concrètes alimentant chaque notation"
          description="Chaque axe est justifié par des éléments vérifiables : badges « Portail » pour les faits dérivés du contexte projet, « MCP » pour les informations à brancher sur des serveurs externes."
          right={
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan" mono>
                Portail · store projet
              </Badge>
              <Badge tone="violet" mono>
                MCP · à brancher
              </Badge>
            </div>
          }
        />
        <div className="grid gap-5 p-5 lg:grid-cols-2 lg:p-6">
          {scoring.axes.map((axis) => {
            const meta = AXIS_META[axis.id]
            const Icon = meta.icon
            return (
              <Card key={axis.id} className="flex flex-col border-slate-200/80 shadow-none">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/[0.06]">
                      <Icon className="h-4 w-4 text-indigo-700" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {meta.label}
                      </h3>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                        axe {scoring.axes.indexOf(axis) + 1} / 6
                      </p>
                    </div>
                  </div>
                  <Badge tone={scoreTone(axis.score)} dot className="shrink-0">
                    {formatScore(axis.score)} / 5
                  </Badge>
                </div>

                <div className="space-y-3 px-5 py-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    {meta.description}
                  </p>
                  <ul className="space-y-2 border-t border-dashed border-slate-100 pt-3">
                    {axis.evidence.map((evidence) => (
                      <EvidenceRow key={evidence.text} {...evidence} />
                    ))}
                  </ul>
                </div>

                <div className="mt-auto flex items-start gap-2 border-t border-slate-100 bg-violet-500/[0.03] px-5 py-3">
                  <Plug className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    <span className="font-medium text-violet-700">
                      Information à définir via sources MCP —{' '}
                    </span>
                    {meta.mcpNote}
                  </p>
                </div>
              </Card>
            )
          })}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/30 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] text-slate-500">
          <Server className="h-3.5 w-3.5 text-indigo-600" />
          Notations calculées à l’affichage depuis le contexte projet — aucun score
          stocké en mémoire ; les sources MCP seront branchées sur les badges « MCP ».
        </p>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => navigate('/deployments')}
          icon={<ExternalLink className="h-3.5 w-3.5" />}
        >
          Inspecter les charts GitOps
        </Button>
      </div>
    </div>
  )
}