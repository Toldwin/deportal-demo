import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Layers3,
  ListChecks,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import type { Component } from '../../types'
import { usePortal } from '../../store/PortalProvider'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Progress } from '../ui/Progress'
import {
  clampPercent,
  cn,
  formatCpu,
  formatMemory,
  timestampLabel,
} from '../../lib/format'
import { getEnvironment } from '../../lib/deploy'
import { countCves, environmentLabel } from '../../lib/status'

export type ResourceKind = 'git' | 'ci' | 'logs' | 'metrics' | 'docs'

interface ResourcePreviewModalProps {
  open: boolean
  kind: ResourceKind | null
  component: Component
  onClose: () => void
}

const resourceConfig: Record<
  ResourceKind,
  { label: string; title: string; description: string; icon: typeof GitBranch; tone: string }
> = {
  git: {
    label: 'Dépôt Git',
    title: 'Dépôt de code',
    description: 'Vue simulée du dépôt GitLab, des branches et des derniers commits.',
    icon: GitBranch,
    tone: 'text-cyan-700 border-cyan-500/30 bg-cyan-600/10',
  },
  ci: {
    label: 'Pipeline CI/CD',
    title: 'Pipeline CI/CD',
    description: 'Dernier build, étapes du pipeline et extrait de logs.',
    icon: ListChecks,
    tone: 'text-emerald-700 border-emerald-500/30 bg-emerald-500/10',
  },
  logs: {
    label: 'Logs centralisés',
    title: 'Logs centralisés · Loki',
    description: 'Flux Grafana/Loki simulé pour le composant actif.',
    icon: Terminal,
    tone: 'text-amber-700 border-amber-500/30 bg-amber-500/10',
  },
  metrics: {
    label: 'Métriques APM',
    title: 'Métriques APM · Prometheus',
    description: 'Golden signals, latence et consommation ressources.',
    icon: Activity,
    tone: 'text-indigo-700 border-indigo-500/30 bg-indigo-500/10',
  },
  docs: {
    label: 'TechDocs / OpenAPI',
    title: 'TechDocs & contrat OpenAPI',
    description: 'Documentation technique publiée et contrat d’API.',
    icon: BookOpen,
    tone: 'text-violet-700 border-violet-500/30 bg-violet-500/10',
  },
}

function GitPreview({ component }: { component: Component }) {
  const commits = [
    {
      sha: component.commit,
      message:
        component.nonConformities[0]?.severity === 'Bloquant'
          ? 'fix(resources): align memory limits with platform policy'
          : 'chore(deps): bump secure base image',
      author: component.owner,
      time: 'il y a 2 h',
    },
    {
      sha: '1f0c9de',
      message: 'feat(api): add refunds observability counters',
      author: component.owner,
      time: 'hier',
    },
    {
      sha: 'a7710bb',
      message: 'ci: publish signed Helm chart to internal registry',
      author: 'platform-bot',
      time: 'il y a 3 jours',
    },
    {
      sha: '72d4e81',
      message: 'docs: refresh TechDocs and runbook links',
      author: component.owner,
      time: 'il y a 5 jours',
    },
  ]
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: 'Branche', value: component.branch, mono: true },
          { label: 'HEAD', value: component.commit, mono: true },
          { label: 'Build', value: `#${component.lastBuild}`, mono: true },
          {
            label: 'CVE critiques',
            value: String(countCves(component, 'Critique')),
            mono: true,
          },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">{item.label}</p>
            <p className="mt-1 truncate font-mono text-xs text-slate-800">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
          <span className="text-[10px] font-medium text-slate-700">Derniers commits</span>
          <Badge tone="slate" mono>
            protected · main
          </Badge>
        </div>
        <div className="divide-y divide-slate-200/80">
          {commits.map((commit) => (
            <div key={commit.sha} className="flex items-start gap-3 px-3 py-2.5">
              <GitCommitHorizontal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-700" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] text-slate-800">{commit.message}</p>
                <p className="mt-0.5 font-mono text-[9px] text-slate-500">
                  {commit.sha} · {commit.author} · {commit.time}
                </p>
              </div>
              <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[10px] leading-relaxed text-slate-600">
        <p className="text-slate-400">$ git ls-tree --name-only origin/main</p>
        <p>Dockerfile</p>
        <p>README.md</p>
        <p>charts/</p>
        <p>src/</p>
        <p>.gitlab-ci.yml</p>
      </div>
    </div>
  )
}

function CiPreview({ component }: { component: Component }) {
  const stages = [
    { name: 'validate', duration: '18 s', detail: 'lint · format' },
    { name: 'build', duration: '1 m 42 s', detail: 'compile · package' },
    { name: 'test', duration: '1 m 07 s', detail: 'unit · integration' },
    { name: 'security', duration: '46 s', detail: 'SAST · Trivy · SBOM' },
    { name: 'image', duration: '38 s', detail: 'build · sign · push' },
    { name: 'deploy:rec', duration: '24 s', detail: 'Helm · ArgoCD' },
  ]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.04] px-3.5 py-3">
        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
        <span className="text-xs font-medium text-emerald-800">
          Build #{component.lastBuild} · succeeded
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {component.branch}@{component.commit}
        </span>
        <Badge tone="emerald" mono className="ml-auto">
          4 m 55 s
        </Badge>
      </div>
      <div className="space-y-1.5">
        {stages.map((stage, index) => (
          <div
            key={stage.name}
            className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/40 px-3 py-2"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
            <span className="font-mono text-[10px] text-slate-700">{stage.name}</span>
            <span className="text-[10px] text-slate-500">{stage.detail}</span>
            <span className="ml-auto font-mono text-[9px] text-slate-500">
              {String(index + 1).padStart(2, '0')} · {stage.duration}
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[10px] leading-relaxed">
        <p className="text-slate-400"># job security / trivy</p>
        <p className="text-slate-600">INFO scanning image registry.gitlab.internal/…</p>
        <p className="text-emerald-700">✓ SBOM generated · 214 packages</p>
        <p className={countCves(component, 'Critique') > 0 ? 'text-rose-700' : 'text-emerald-700'}>
          {countCves(component, 'Critique') > 0
            ? `✗ ${countCves(component, 'Critique')} critical vulnerability detected (policy: warn)`
            : '✓ no critical vulnerability detected'}
        </p>
        <p className="text-slate-500">INFO pipeline artifact signed · cosign</p>
      </div>
    </div>
  )
}

function LogsPreview({ component }: { component: Component }) {
  const prod = getEnvironment(component, 'prod')
  const hasIssue = component.k8sStatus === 'Degraded'
  const lines = [
    { level: 'INFO', text: `request GET /health 200 2ms trace=7f2a${component.commit.slice(0, 4)}` },
    { level: 'INFO', text: `request POST /v1/payments 201 142ms trace=af91${component.commit.slice(0, 4)}` },
    { level: 'INFO', text: 'kafka consumer group payment-core lag=0 partitions=6' },
    { level: 'WARN', text: 'connection pool utilization 82% (12/14) — monitoring' },
    { level: 'INFO', text: 'reconciliation batch scheduled at 02:00 Europe/Paris' },
  ]
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="slate" mono>
          env=PROD
        </Badge>
        <Badge tone="slate" mono>
          app={component.name}
        </Badge>
        <Badge tone="slate" mono>
          last 15m
        </Badge>
        <span className="ml-auto font-mono text-[9px] text-slate-500">
          {component.gitops.liveVersion} · {environmentLabel(prod)}
        </span>
      </div>
      <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[10px] leading-relaxed">
        {lines.map((line, index) => (
          <p key={index} className="flex gap-2.5 py-0.5">
            <span className="shrink-0 text-slate-400">
              09:4{index}:{String(10 + index * 7).padStart(2, '0')}
            </span>
            <span
              className={cn(
                'w-9 shrink-0',
                line.level === 'WARN' ? 'text-amber-700' : 'text-cyan-700',
              )}
            >
              {line.level}
            </span>
            <span className="text-slate-600">{line.text}</span>
          </p>
        ))}
        {hasIssue && (
          <>
            <p className="mt-1 flex gap-2.5 py-0.5">
              <span className="shrink-0 text-slate-400">09:47:02</span>
              <span className="w-9 shrink-0 text-rose-700">ERROR</span>
              <span className="text-rose-700">
                ImagePullBackOff — failed to pull image "{component.name}:v1.2.4": not found
              </span>
            </p>
            <p className="flex gap-2.5 py-0.5">
              <span className="shrink-0 text-slate-400">09:47:04</span>
              <span className="w-9 shrink-0 text-amber-700">WARN</span>
              <span className="text-slate-600">
                back-off 10s restarting failed container — check registry credentials
              </span>
            </p>
          </>
        )}
        <p className="mt-1 flex gap-2.5 py-0.5">
          <span className="shrink-0 text-slate-400">09:47:18</span>
          <span className="w-9 shrink-0 text-emerald-700">INFO</span>
          <span className="text-slate-600">loki query completed · 148 lines · 0 dropped</span>
        </p>
      </div>
      <p className="font-mono text-[9px] text-slate-500">
        grafana.internal/explore/loki?app={component.name} · requête simulée
      </p>
    </div>
  )
}

function MetricsPreview({ component }: { component: Component }) {
  const prod = getEnvironment(component, 'prod')
  const cpuPercent = clampPercent((prod.cpu.usage / prod.cpu.limit) * 100)
  const memoryPercent = clampPercent((prod.memory.usage / prod.memory.limit) * 100)
  const kpis = [
    { label: 'p95 latence', value: '184 ms', delta: '-12%', good: true },
    { label: 'Taux d’erreur', value: '0.12 %', delta: '-0.04', good: true },
    { label: 'Requêtes / s', value: '1.24k', delta: '+8%', good: true },
    { label: 'Saturation', value: `${memoryPercent}%`, delta: 'stable', good: memoryPercent < 80 },
  ]
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">{kpi.label}</p>
            <p className="mt-1 font-mono text-base font-semibold text-slate-900">{kpi.value}</p>
            <p className={cn('text-[9px]', kpi.good ? 'text-emerald-700' : 'text-amber-700')}>
              {kpi.delta}
            </p>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50/40 p-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-medium text-slate-700">Latence p95 · 60 min</p>
          <Badge tone="emerald" mono>
            SLO 250ms
          </Badge>
        </div>
        <svg viewBox="0 0 300 70" className="mt-2 h-24 w-full" role="img" aria-label="Sparkline latence p95">
          <defs>
            <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,50 L20,44 L40,47 L60,32 L80,38 L100,28 L120,30 L140,22 L160,35 L180,25 L200,29 L220,20 L240,32 L260,24 L280,27 L300,18 L300,70 L0,70 Z"
            fill="url(#sparkFill)"
          />
          <path
            d="M0,50 L20,44 L40,47 L60,32 L80,38 L100,28 L120,30 L140,22 L160,35 L180,25 L200,29 L220,20 L240,32 L260,24 L280,27 L300,18"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line x1="0" y1="10" x2="300" y2="10" stroke="#f43f5e" strokeDasharray="3 4" strokeWidth="0.8" opacity="0.5" />
        </svg>
        <p className="mt-1 font-mono text-[9px] text-slate-500">
          api_http_request_duration_seconds · prod · Prometheus
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-600">CPU</span>
            <span className="font-mono text-slate-700">
              {formatCpu(prod.cpu.usage)} / {formatCpu(prod.cpu.limit)}
            </span>
          </div>
          <Progress value={prod.cpu.usage} max={prod.cpu.limit} tone="cyan" className="mt-2" />
          <p className="mt-1.5 font-mono text-[9px] text-slate-500">
            request {formatCpu(prod.cpu.request)} · {cpuPercent}% de la limite
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-600">Mémoire</span>
            <span className="font-mono text-slate-700">
              {formatMemory(prod.memory.usage)} / {formatMemory(prod.memory.limit)}
            </span>
          </div>
          <Progress value={prod.memory.usage} max={prod.memory.limit} tone="indigo" className="mt-2" />
          <p className="mt-1.5 font-mono text-[9px] text-slate-500">
            request {formatMemory(prod.memory.request)} · {memoryPercent}% de la limite
          </p>
        </div>
      </div>
    </div>
  )
}

function DocsPreview({ component }: { component: Component }) {
  const spring = component.type === 'spring'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
        <BookOpen className="h-4 w-4 text-violet-700" />
        <div>
          <p className="text-[11px] font-medium text-slate-800">
            TechDocs · {component.name}
          </p>
          <p className="font-mono text-[9px] text-slate-500">
            publié il y a 2 jours · source/{component.branch}/docs
          </p>
        </div>
        <Badge tone="violet" className="ml-auto">
          OpenAPI v3.1
        </Badge>
      </div>
      {spring ? (
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-700">
            Endpoints exposés
          </div>
          <table className="w-full text-left text-[10px]">
            <thead>
              <tr className="border-b border-slate-200 text-[9px] uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2">Méthode</th>
                <th className="px-3 py-2">Chemin</th>
                <th className="px-3 py-2">Résumé</th>
                <th className="px-3 py-2">Codes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {[
                ['GET', '/v1/payments/{id}', 'Détail d’un paiement', '200 · 404 · 429'],
                ['POST', '/v1/payments', 'Créer un encaissement', '201 · 400 · 429'],
                ['POST', '/v1/refunds', 'Rembourser un paiement', '202 · 409 · 429'],
                ['GET', '/actuator/health', 'Sonde de santé', '200 · 503'],
              ].map(([method, path, summary, codes]) => (
                <tr key={path}>
                  <td className="px-3 py-2">
                    <span
                      className={cn(
                        'rounded border px-1.5 py-0.5 font-mono text-[8px]',
                        method === 'GET'
                          ? 'border-cyan-500/30 bg-cyan-600/10 text-cyan-700'
                          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700',
                      )}
                    >
                      {method}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-700">{path}</td>
                  <td className="px-3 py-2 text-slate-600">{summary}</td>
                  <td className="px-3 py-2 font-mono text-slate-500">{codes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ['Architecture', 'Shell Angular 19 · feature modules · core services'],
            ['Design System', 'Tokens, composants et règles d’accessibilité'],
            ['Authentification', 'OIDC Authorization Code + PKCE · scopes pfsv2'],
            ['Runbook', 'Incident, rollback et vérification post-déploiement'],
          ].map(([title, detail]) => (
            <div key={title} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-800">
                <Layers3 className="h-3 w-3 text-violet-700" />
                {title}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{detail}</p>
            </div>
          ))}
        </div>
      )}
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
        <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
          Guardrails documentaires
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge tone="emerald" dot>OpenAPI valide</Badge>
          <Badge tone="emerald" dot>TechDocs publié</Badge>
          <Badge tone="amber" dot>Rate-limit à documenter</Badge>
          <Badge tone="slate" mono>owner {component.owner}</Badge>
        </div>
      </div>
    </div>
  )
}

export function ResourcePreviewModal({
  open,
  kind,
  component,
  onClose,
}: ResourcePreviewModalProps) {
  const { pushToast } = usePortal()
  const config = kind ? resourceConfig[kind] : null
  if (!config) return null
  const Icon = config.icon
  const url = kind ? component.links[kind] : ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg border', config.tone)}>
            <Icon className="h-4 w-4" />
          </span>
          {config.title}
        </span>
      }
      description={
        <span className="flex flex-wrap items-center gap-1.5">
          {config.description}
          <span className="font-mono text-[10px] text-slate-500">· prévisualisation simulée</span>
        </span>
      }
      footer={
        <>
          <Button
            variant="ghost"
            icon={<Copy className="h-3.5 w-3.5" />}
            onClick={() => {
              pushToast({
                kind: 'success',
                title: 'Lien copié',
                description: url,
              })
            }}
          >
            Copier le lien
          </Button>
          <Button
            variant="outline"
            icon={<ExternalLink className="h-3.5 w-3.5" />}
            onClick={() => {
              pushToast({
                kind: 'info',
                title: 'Ouverture externe simulée',
                description: 'Un onglet réel s’ouvrirait vers l’outil interne.',
              })
            }}
          >
            Ouvrir dans l’outil
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
        </>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2">
        <span className="truncate font-mono text-[10px] text-slate-600">{url}</span>
        <Badge tone="amber" mono>
          MOCK DATA
        </Badge>
      </div>
      {kind === 'git' && <GitPreview component={component} />}
      {kind === 'ci' && <CiPreview component={component} />}
      {kind === 'logs' && <LogsPreview component={component} />}
      {kind === 'metrics' && <MetricsPreview component={component} />}
      {kind === 'docs' && <DocsPreview component={component} />}
      <p className="mt-4 flex items-center gap-1.5 font-mono text-[9px] text-slate-400">
        <Clock className="h-3 w-3" />
        instantané à {timestampLabel()} · {component.name} · PFSv2 Toulouse
      </p>
    </Modal>
  )
}
