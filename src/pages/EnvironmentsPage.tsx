import { useNavigate } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  Boxes,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  ScrollText,
  Server,
  ShieldAlert,
  X,
} from 'lucide-react'
import type { Component } from '../types'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeader } from '../components/ui/Card'
import { ENV_LABELS, ENV_ORDER, cn } from '../lib/format'
import { getEnvironment } from '../lib/deploy'
import { environmentTone } from '../lib/status'
import {
  environmentNamespace,
  environmentProbes,
  environmentUrl,
  vaultSecretPath,
} from '../lib/environments'

function ProbeChip({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      title={ok ? `${label} · probe OK` : `${label} · probe KO`}
      className={cn(
        'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9px]',
        ok
          ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-700'
          : 'border-rose-500/25 bg-rose-500/[0.06] text-rose-700',
      )}
    >
      {label}
      {ok ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
    </span>
  )
}

const podStateLabel: Record<string, string> = {
  Ready: 'Ready',
  Progressing: 'Progressing',
  CrashLoopBackOff: 'CrashLoop',
  ImagePullBackOff: 'ImagePull',
}

export function EnvironmentsPage() {
  const { activeProject, restartRollout, pushToast } = usePortal()
  const navigate = useNavigate()

  const components = [...activeProject.components].sort((a, b) =>
    a.name.localeCompare(b.name),
  )
  const envKeys = ENV_ORDER

  if (components.length === 0) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow="05 // Environnements"
          title="Environnements du Projet"
          description="Statut de déploiement PFSv2, accès, santé et secrets des environnements — portés par le projet, pas par un composant."
        />
        <Card className="overflow-hidden">
          <div className="relative flex flex-col items-center px-6 py-14 text-center">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
            <Server className="h-7 w-7 text-slate-400" />
            <h2 className="mt-5 text-base font-semibold text-slate-900">
              Aucun composant dans ce projet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Les environnements suivent les composants du projet actif. Créez ou
              sélectionnez un projet qui contient au moins un composant.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                onClick={() => navigate('/components')}
                icon={<Boxes className="h-4 w-4" />}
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

  const sortedEnvs = (component: Component) =>
    [...component.environments].sort(
      (a, b) => ENV_ORDER.indexOf(a.key) - ENV_ORDER.indexOf(b.key),
    )

  const issues = components.flatMap((component) =>
    sortedEnvs(component)
      .filter((environment) => environmentTone(environment) === 'rose')
      .map((environment) => ({ component, environment })),
  )

  const accessRows = components.flatMap((component) =>
    sortedEnvs(component).map((environment) => ({ component, environment })),
  )

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      pushToast({
        kind: 'success',
        title: 'URL copiée dans le presse-papiers',
        description: url,
      })
    } catch {
      pushToast({
        kind: 'error',
        title: 'Copie impossible',
        description: 'Le presse-papiers est indisponible dans ce navigateur.',
      })
    }
  }

  const podCounters = components.reduce(
    (acc, component) => {
      for (const environment of component.environments) {
        acc.ready += environment.podsReady
        acc.total += environment.podsTotal
      }
      return acc
    },
    { ready: 0, total: 0 },
  )

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="05 // Environnements"
        title="Environnements du Projet"
        description="Statut de déploiement PFSv2, accès et santé des environnements de tous les composants du projet — pilotage d’exploitation sans quitter le portail."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {activeProject.name}
            </Badge>
            <Badge tone="slate" mono>
              {components.length} composants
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
                  title: 'Contexte actualisé',
                  description: 'Kubernetes, ArgoCD et Vault ont été interrogés à l’instant.',
                })
              }
            >
              Rafraîchir
            </Button>
            <Button
              variant="ghost"
              icon={<Boxes className="h-4 w-4" />}
              onClick={() => navigate('/components')}
            >
              Composants du projet
            </Button>
          </>
        }
      />

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section A · Kubernetes"
          title="Statut de déploiement PFSv2"
          description="Matrice composants × environnements : disponibilité des pods, état runtime et cibles en alerte — un rollout relançable cible par cible."
          right={
            <>
              <Badge tone="slate" mono>
                {components.length} composants
              </Badge>
              <Badge tone={issues.length > 0 ? 'rose' : 'emerald'} dot>
                {issues.length} alerte{issues.length > 1 ? 's' : ''}
              </Badge>
            </>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                <th className="px-4 py-2.5 font-medium">Composant</th>
                {envKeys.map((key) => (
                  <th key={key} className="px-3 py-2.5 font-medium">
                    {ENV_LABELS[key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {components.map((component) => (
                <tr key={component.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="truncate font-mono text-[11px] font-medium text-slate-800">
                      {component.name}
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-500">
                      {component.stack} · prod {getEnvironment(component, 'prod').version}
                    </p>
                  </td>
                  {envKeys.map((key) => {
                    const environment = getEnvironment(component, key)
                    const tone = environmentTone(environment)
                    return (
                      <td
                        key={key}
                        title={`${component.name} @ ${ENV_LABELS[key]} · ${environment.podState}`}
                        className="px-3 py-3"
                      >
                        <span
                          className={cn(
                            'font-mono text-[10px] font-medium',
                            tone === 'rose'
                              ? 'text-rose-700'
                              : tone === 'amber'
                                ? 'text-amber-600'
                                : 'text-emerald-700',
                          )}
                        >
                          {environment.podsReady}/{environment.podsTotal} pods
                        </span>
                        <span className="mt-0.5 block font-mono text-[9px] text-slate-400">
                          {podStateLabel[environment.podState]}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-5 pt-0">
          {issues.length > 0 && (
            <div className="mb-4 space-y-2 rounded-lg border border-rose-500/25 bg-rose-500/[0.055] px-3.5 py-3">
              {issues.map(({ component, environment }) => (
                <div
                  key={`${component.id}-${environment.key}`}
                  className="flex flex-wrap items-center gap-3"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-700" />
                  <p className="text-[11px] text-rose-800">
                    <span className="font-mono font-medium">{component.name}</span> @{' '}
                    {ENV_LABELS[environment.key]} —{' '}
                    <span className="text-rose-700/80">{environment.lastEvent}</span>
                  </p>
                  <Button
                    size="sm"
                    variant="danger"
                    className="ml-auto"
                    onClick={() =>
                      restartRollout(activeProject.id, component.id, environment.key)
                    }
                  >
                    Relancer le rollout
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50/40 px-3 py-2 font-mono text-[9px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <Activity className="h-3 w-3 text-emerald-600" />
              pods observés {podCounters.total} · prêts {podCounters.ready}
            </span>
            <span>cluster {activeProject.gitops.cluster}</span>
            <span>
              namespaces {components.length * ENV_ORDER.length} actifs
            </span>
            <span className="ml-auto text-slate-600">
              argocd {activeProject.gitops.argocdApp} · synchro il y a{' '}
              {activeProject.gitops.lastSyncMinutes} min
            </span>
          </div>
        </div>
      </Card>

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section B · Accès & santé"
          title="Points d’accès, sondes et secrets par cible"
          description="URLs d’ingress dérivées du projet : copie en un clic, namespaces, probes liveness/readiness et chemins Vault — une ligne par composant × environnement."
          right={
            <Badge tone="slate" mono>
              {accessRows.length} cibles
            </Badge>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                <th className="px-4 py-2.5 font-medium">Composant</th>
                <th className="px-3 py-2.5 font-medium">Environnement</th>
                <th className="px-3 py-2.5 font-medium">URL d’accès</th>
                <th className="px-3 py-2.5 font-medium">Namespace</th>
                <th className="px-3 py-2.5 font-medium">Probes L/R</th>
                <th className="px-4 py-2.5 font-medium">Secret Vault</th>
              </tr>
            </thead>
            <tbody>
              {accessRows.map(({ component, environment }) => {
                const url = environmentUrl(component.name, environment.key)
                const namespace = environmentNamespace(
                  component.name,
                  environment.key,
                )
                const vaultPath = vaultSecretPath(
                  activeProject.name,
                  component.name,
                  environment.key,
                )
                const probes = environmentProbes(environment.podState)
                return (
                  <tr
                    key={`${component.id}-${environment.key}`}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3 font-mono text-[10px] text-slate-700">
                      {component.name}
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={environmentTone(environment)} dot mono>
                        {ENV_LABELS[environment.key]}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <code className="max-w-[240px] truncate font-mono text-[10px] text-slate-700">
                          {url}
                        </code>
                        <button
                          type="button"
                          aria-label={`Copier l’URL d’accès ${component.name} · ${ENV_LABELS[environment.key]}`}
                          onClick={() => copyUrl(url)}
                          className="rounded border border-slate-200 p-1 text-slate-400 transition hover:border-cyan-400/50 hover:text-cyan-700"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <code className="font-mono text-[10px] text-slate-600">
                        {namespace}
                      </code>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <ProbeChip label="L" ok={probes.liveness === 'ok'} />
                        <ProbeChip label="R" ok={probes.readiness === 'ok'} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code
                        className="block max-w-[220px] truncate font-mono text-[10px] text-slate-600"
                        title={vaultPath}
                      >
                        {vaultPath}
                      </code>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section C · Observabilité"
          title="Exploitation par composant"
          description="Ouvrir une cible pour simuler l’accès aux intégrations de supervision : logs Loki, métriques Prometheus et runbooks TechDocs."
          right={
            <Badge tone="slate" mono>
              {components.length} composants × 3 intégrations
            </Badge>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                <th className="px-4 py-2.5 font-medium">Composant</th>
                <th className="px-3 py-2.5 font-medium">Logs applicatifs · Loki</th>
                <th className="px-3 py-2.5 font-medium">Métriques · Prometheus</th>
                <th className="px-4 py-2.5 font-medium">Runbook · TechDocs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {components.map((component) => (
                <tr key={component.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-[10px] text-slate-700">
                    {component.name}
                  </td>
                  {[
                    { icon: ScrollText, url: component.links.logs },
                    { icon: Activity, url: component.links.metrics },
                    { icon: BookOpen, url: component.links.docs },
                  ].map((tile) => (
                    <td key={tile.url} className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          pushToast({
                            kind: 'info',
                            title: `Ouverture simulée · ${component.name}`,
                            description: tile.url,
                          })
                        }
                        className="group flex max-w-full items-center gap-1.5 rounded border border-slate-200 bg-white/60 px-2 py-1 text-left transition hover:border-cyan-400/40 hover:bg-cyan-50/40"
                      >
                        <tile.icon className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-cyan-600" />
                        <code className="min-w-0 truncate font-mono text-[9px] text-slate-500">
                          {tile.url}
                        </code>
                        <ExternalLink className="h-2.5 w-2.5 shrink-0 text-slate-400 group-hover:text-cyan-600" />
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/30 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] text-slate-500">
          <Server className="h-3.5 w-3.5 text-indigo-600" />
          URLs, namespaces et chemins Vault dérivés à l’affichage du contexte projet —
          aucune donnée d’environnement stockée en mémoire.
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