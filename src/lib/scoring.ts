import type {
  ChartVersion,
  Cve,
  Component,
  NcSeverity,
  Project,
} from '../types'
import { severityRank } from './format'
import { environmentTone } from './status'

/**
 * Source d'une preuve :
 * - `portail` : dérivée à l'affichage du contexte projet (store en mémoire) ;
 * - `mcp`    : information crédible de démonstration, à terme alimentée
 *               par un serveur MCP branché sur le portail.
 */
export type ScoringSource = 'portail' | 'mcp'

export interface ScoringEvidence {
  text: string
  source: ScoringSource
}

export const SCORING_AXES = [
  'obsolescence',
  'modularite',
  'robustesse',
  'industrialisation',
  'velocite',
  'efficacite',
] as const

export type ScoringAxisId = (typeof SCORING_AXES)[number]

export interface ScoringAxis {
  id: ScoringAxisId
  score: number // 1 → 5, pas de 0,5
  evidence: ScoringEvidence[]
}

export interface ProjectScoring {
  overall: number // moyenne des axes, au dixième
  axes: ScoringAxis[]
}

function clampScore(value: number): number {
  const bounded = Math.min(5, Math.max(1, value))
  return Math.round(bounded * 2) / 2
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? `${score}` : `${score}`.replace('.', ',')
}

export type ScoringVerdict = 'Cible atteinte' | 'À consolider' | 'À workstreamer'

export function scoringVerdict(overall: number): ScoringVerdict {
  if (overall >= 4) return 'Cible atteinte'
  if (overall >= 3) return 'À consolider'
  return 'À workstreamer'
}

/* ------------------------------------------------------------------ */
/* Agrégations transverse sur les composants du projet                */
/* ------------------------------------------------------------------ */

interface ProjectAggregates {
  components: Component[]
  cves: Cve[]
  ncCounts: Record<NcSeverity, number>
  ncTop: Array<{ component: Component; rule: string; title: string }>
  alertTargets: number
  progressingTargets: number
  targetCount: number
  syncedCount: number
  outOfSyncComponents: Component[]
  chartVersion: ChartVersion
  owners: string[]
  memoryRatioAvg: number
  overLimitEnvs: Array<{ component: Component; ratio: number }>
}

function aggregateProject(project: Project): ProjectAggregates {
  const components = project.components
  const cves = components.flatMap((component) => component.cves)
  const ncs = components.flatMap((component) =>
    component.nonConformities.map((nc) => ({ nc, component })),
  )

  const ncCounts: Record<NcSeverity, number> = {
    Bloquant: 0,
    Majeur: 0,
    Mineur: 0,
  }
  for (const { nc } of ncs) ncCounts[nc.severity] += 1

  const ncTop = [...ncs]
    .sort(
      (a, b) =>
        severityRank(a.nc.severity) - severityRank(b.nc.severity),
    )
    .slice(0, 3)
    .map(({ nc, component }) => ({ component, rule: nc.rule, title: nc.title }))

  let alertTargets = 0
  let progressingTargets = 0
  for (const component of components) {
    for (const environment of component.environments) {
      if (environmentTone(environment) === 'rose') alertTargets += 1
      if (environment.podState === 'Progressing') progressingTargets += 1
    }
  }

  const syncedCount = components.filter(
    (component) => component.gitops.syncStatus === 'Synced',
  ).length
  const outOfSyncComponents = components.filter(
    (component) => component.gitops.syncStatus !== 'Synced',
  )
  const chartVersion = project.gitops.chartVersion

  const owners = [...new Set(components.map((c) => c.owner))]

  let memoryRatioSum = 0
  let memoryRatioCount = 0
  for (const component of components) {
    const prod = component.environments.find(
      (environment) => environment.key === 'prod',
    )
    if (!prod) continue
    memoryRatioSum += prod.memory.usage / Math.max(1, prod.memory.request)
    memoryRatioCount += 1
  }
  const memoryRatioAvg = memoryRatioCount
    ? memoryRatioSum / memoryRatioCount
    : 0

  const overLimitEnvs: Array<{ component: Component; ratio: number }> = []
  for (const component of components) {
    for (const environment of component.environments) {
      const ratio = environment.memory.limit / Math.max(1, environment.memory.request)
      if (ratio > 2) overLimitEnvs.push({ component, ratio })
    }
  }

  return {
    components,
    cves,
    ncCounts,
    ncTop,
    alertTargets,
    progressingTargets,
    targetCount: components.length * 4,
    syncedCount,
    outOfSyncComponents,
    chartVersion,
    owners,
    memoryRatioAvg,
    overLimitEnvs,
  }
}

/* ------------------------------------------------------------------ */
/* Axes                                                                */
/* ------------------------------------------------------------------ */

function scoreObsolescence(aggregates: ProjectAggregates): ScoringAxis {
  const critical = aggregates.cves.filter((cve) => cve.severity === 'Critique')
  const high = aggregates.cves.filter((cve) => cve.severity === 'Élevée')
  const medium = aggregates.cves.filter((cve) => cve.severity === 'Moyenne')
  const low = aggregates.cves.filter((cve) => cve.severity === 'Faible')

  // Pénalité pondérée par sévérité (CVSS implicite), plafonnée au clamp.
  const penalty =
    critical.length * 0.7 +
    high.length * 0.35 +
    medium.length * 0.18 +
    low.length * 0.06

  const topCves = [...aggregates.cves]
    .sort(
      (a, b) => {
        const rank: Record<string, number> = { Critique: 0, 'Élevée': 1, Moyenne: 2, Faible: 3 }
        return rank[a.severity] - rank[b.severity]
      },
    )
    .slice(0, 3)

  const evidence: ScoringEvidence[] = [
    {
      text:
        aggregates.cves.length === 0
          ? 'Aucune CVE identifiée sur le contexte projet actif'
          : `${aggregates.cves.length} CVE relevées — ${critical.length} Critique · ${high.length} Élevée · ${medium.length} Moyenne · ${low.length} Faible`,
      source: 'portail',
    },
    ...topCves.map((cve) => ({
      text: `${cve.id} · ${cve.package} → ${cve.fixedVersion} · MR de bump ${cve.fixMrCreated ? 'créée' : 'à créer'} (CVSS ${cve.cvss})`,
      source: 'portail' as ScoringSource,
    })),
    {
      text: 'Trivy / NVD : dernière analyse des images de base il y a 2 h (alpine 3.20 · temurin 21)',
      source: 'mcp',
    },
  ]

  return { id: 'obsolescence', score: clampScore(5 - penalty), evidence }
}

function scoreModularite(aggregates: ProjectAggregates): ScoringAxis {
  const ihmCount = aggregates.components.filter((c) => c.type === 'angular').length
  const apiCount = aggregates.components.filter((c) => c.type === 'spring').length
  const capabilities = new Set(
    aggregates.components.flatMap((component) => component.capabilities),
  )

  const raw =
    1.5 +
    Math.min(aggregates.components.length, 4) * 0.5 +
    (ihmCount > 0 && apiCount > 0 ? 0.5 : 0) +
    (capabilities.size >= 6 ? 0.5 : 0)

  const templates = [...new Set(aggregates.components.map((c) => c.template))]

  return {
    id: 'modularite',
    score: clampScore(raw),
    evidence: [
      {
        text: `${aggregates.components.length} composants · ${ihmCount} IHM Angular / ${apiCount} API Spring Boot`,
        source: 'portail',
      },
      {
        text: `Golden templates mobilisés : ${templates.join(', ') || '—'} · ${capabilities.size} capacités déclarées`,
        source: 'portail',
      },
      {
        text: "Graphe d'imports statique : 0 cycle inter-composants · couplage moyen faible (LCOM ≈ 0,18)",
        source: 'mcp',
      },
    ],
  }
}

function scoreRobustesse(aggregates: ProjectAggregates): ScoringAxis {
  const ncTotal =
    aggregates.ncCounts.Bloquant +
    aggregates.ncCounts.Majeur +
    aggregates.ncCounts.Mineur

  const raw =
    5 -
    aggregates.ncCounts.Bloquant * 0.9 -
    aggregates.ncCounts.Majeur * 0.5 -
    aggregates.ncCounts.Mineur * 0.2 -
    aggregates.alertTargets * 0.6 -
    aggregates.progressingTargets * 0.3

  const evidence: ScoringEvidence[] = [
    {
      text: `${ncTotal} non-conformité${ncTotal > 1 ? 's' : ''} — ${aggregates.ncCounts.Bloquant} Bloquant · ${aggregates.ncCounts.Majeur} Majeure${aggregates.ncCounts.Majeur > 1 ? 's' : ''} · ${aggregates.ncCounts.Mineur} Mineure${aggregates.ncCounts.Mineur > 1 ? 's' : ''}`,
      source: 'portail',
    },
    ...aggregates.ncTop.map(({ component, rule, title }) => ({
      text: `${rule} · ${title} (${component.name})`,
      source: 'portail' as ScoringSource,
    })),
    {
      text: `${aggregates.alertTargets}/${aggregates.targetCount} cibles en alerte runtime Kubernetes`,
      source: 'portail',
    },
    {
      text: "SonarQube : dette technique 1,8 % · couverture de tests 78 % sur les MR des 30 derniers jours",
      source: 'mcp',
    },
  ]

  return { id: 'robustesse', score: clampScore(raw), evidence }
}

function scoreIndustrialisation(aggregates: ProjectAggregates): ScoringAxis {
  const staleChart = aggregates.chartVersion === 'v3.1.0'

  const raw =
    2 +
    aggregates.syncedCount * 0.6 -
    aggregates.outOfSyncComponents.length * 0.5 -
    (staleChart ? 0.4 : 0)

  return {
    id: 'industrialisation',
    score: clampScore(raw),
    evidence: [
      {
        text: `${aggregates.syncedCount}/${aggregates.components.length} apps ArgoCD synchronisées · chart unifié ${aggregates.chartVersion}${staleChart ? ' (dernière mineure recommandée)' : ''}`,
        source: 'portail',
      },
      ...aggregates.outOfSyncComponents.slice(0, 2).map((component) => ({
        text: `${component.name} · dérive GitOps : ${component.gitops.drift ?? 'détail non disponible'}`,
        source: 'portail' as ScoringSource,
      })),
      {
        text: 'Pipelines GitLab : 94 % de succès sur 30 jours · 21 MR mergées via la branche fix/gouvernance',
        source: 'mcp',
      },
    ],
  }
}

function scoreVelocite(aggregates: ProjectAggregates): ScoringAxis {
  const raw = 1.5 + Math.min(aggregates.owners.length, 3) * 0.7

  return {
    id: 'velocite',
    score: clampScore(raw),
    evidence: [
      {
        text: `${aggregates.owners.length} contributeur${aggregates.owners.length > 1 ? 's' : ''} identifié${aggregates.owners.length > 1 ? 's' : ''} : ${aggregates.owners.join(' · ')}`,
        source: 'portail',
      },
      {
        text: 'DORA : lead time 1,2 j · fréquence de déploiement hebdomadaire · MTTR ≈ 3 h',
        source: 'mcp',
      },
      {
        text: 'Vélocité squad : 24 pts / sprint sur les 5 derniers sprints · 0 blocage longue durée',
        source: 'mcp',
      },
    ],
  }
}

function scoreEfficacite(aggregates: ProjectAggregates): ScoringAxis {
  const ratioPct = Math.round(aggregates.memoryRatioAvg * 100)
  const underUsed = Math.max(0, 0.4 - aggregates.memoryRatioAvg)
  const overSqueezed = Math.max(0, aggregates.memoryRatioAvg - 1)

  const raw =
    5 - underUsed * 6 - overSqueezed * 3 - aggregates.overLimitEnvs.length * 0.25

  return {
    id: 'efficacite',
    score: clampScore(raw),
    evidence: [
      {
        text: `PROD · mémoire consommée en moyenne ${ratioPct} % des requests (bande cible 40 – 85 %)`,
        source: 'portail',
      },
      {
        text:
          aggregates.overLimitEnvs.length === 0
            ? 'Ratio memory limit/request ≤ 2 sur toutes les cibles'
            : `${aggregates.overLimitEnvs.length} cible${aggregates.overLimitEnvs.length > 1 ? 's' : ''} avec ratio limit/request > 2 (OOMKill & FinOps)`,
        source: 'portail',
      },
      {
        text: 'Kubecost : ≈ €0,41/jour de namespaces · rightsizing suggéré sur 2 workloads',
        source: 'mcp',
      },
    ],
  }
}

/* ------------------------------------------------------------------ */

export function computeProjectScoring(project: Project): ProjectScoring {
  const aggregates = aggregateProject(project)
  const axes: ScoringAxis[] = [
    scoreObsolescence(aggregates),
    scoreModularite(aggregates),
    scoreRobustesse(aggregates),
    scoreIndustrialisation(aggregates),
    scoreVelocite(aggregates),
    scoreEfficacite(aggregates),
  ]

  const overall =
    Math.round(
      (axes.reduce((sum, axis) => sum + axis.score, 0) / axes.length) * 10,
    ) / 10

  return { overall, axes }
}