import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Boxes,
  ChevronDown,
  GitCompareArrows,
  Layers3,
  Plus,
  RefreshCw,
  Workflow,
} from 'lucide-react'
import type { ChartVersion, Component } from '../types'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { GitOpsHeader } from '../components/deployments/GitOpsHeader'
import { RepoExplorer } from '../components/deployments/RepoExplorer'
import { ValuesComparison } from '../components/deployments/ValuesComparison'
import { YamlPreview } from '../components/deployments/YamlPreview'
import { SyncMatrix } from '../components/deployments/SyncMatrix'
import { PromoteModal } from '../components/deployments/PromoteModal'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import {
  buildFileContent,
  buildValuesRows,
  DEFAULT_FILE,
  getEnvironment,
} from '../lib/deploy'
import { cn } from '../lib/format'

export function DeploymentsPage() {
  const {
    activeProject,
    activeComponent,
    updateGitOpsStatus,
    pushToast,
  } = usePortal()
  const navigate = useNavigate()
  const [selectedFile, setSelectedFile] = useState(DEFAULT_FILE)
  const [chartVersion, setChartVersion] = useState<ChartVersion>(
    activeProject.gitops.chartVersion,
  )
  const [focusId, setFocusId] = useState(
    activeComponent?.id ?? activeProject.components[0]?.id ?? '',
  )
  const [promoteTarget, setPromoteTarget] = useState<Component | null>(null)

  useEffect(() => {
    setSelectedFile(DEFAULT_FILE)
    setChartVersion(activeProject.gitops.chartVersion)
    setFocusId(
      activeComponent?.projectId === activeProject.id
        ? activeComponent.id
        : (activeProject.components[0]?.id ?? ''),
    )
  }, [activeProject.id])

  useEffect(() => {
    if (
      activeComponent &&
      activeComponent.projectId === activeProject.id
    ) {
      setFocusId(activeComponent.id)
    }
  }, [activeComponent?.id, activeProject.id])

  const focusComponent =
    activeProject.components.find((component) => component.id === focusId) ??
    activeProject.components[0]

  const handleSync = (component: Component) => {
    updateGitOpsStatus(activeProject.id, component.id, 'Progressing')
    pushToast({
      kind: 'info',
      title: `Synchronisation ArgoCD · ${component.name}`,
      description: 'Application du diff Git vers le cluster PFSv2…',
    })
    window.setTimeout(() => {
      updateGitOpsStatus(activeProject.id, component.id, 'Synced')
      pushToast({
        kind: 'success',
        title: `${component.name} synchronisé`,
        description: 'Aucun diff restant · ArgoCD health Healthy.',
      })
    }, 2000)
  }

  const handleChartVersionChange = (version: ChartVersion) => {
    setChartVersion(version)
    pushToast(
      version === 'v3.2.0'
        ? {
            kind: 'success',
            title: 'Chart v3.2.0 sélectionné',
            description:
              'Version recommandée : guards sécurité et topologie multi-zone inclus.',
          }
        : {
            kind: 'warning',
            title: 'Chart v3.1.0 sélectionné',
            description:
              'Version de maintenance : les guards readOnlyRootFilesystem ne sont pas inclus.',
          },
    )
  }

  if (!focusComponent) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow="04 // Déploiement unifié & GitOps"
          title="Déploiement Unifié (Charts GitOps)"
          description="Le dépôt GitOps du projet est prêt, mais aucun composant n’est encore déclaré."
          meta={
            <Badge tone="cyan" mono dot>
              {activeProject.name}
            </Badge>
          }
        />
        <EmptyState
          icon={Workflow}
          title="Aucun chart à déployer"
          description="Créez un composant dans le projet actif pour générer ses values par environnement et alimenter la matrice de synchronisation GitOps."
          action={
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/components')}
            >
              Créer un composant
            </Button>
          }
        />
      </div>
    )
  }

  const rows = buildValuesRows(focusComponent)
  const fileContent = buildFileContent(
    activeProject,
    focusComponent,
    selectedFile,
    chartVersion,
  )
  const prod = getEnvironment(focusComponent, 'prod')
  const rec = getEnvironment(focusComponent, 'rec')

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="04 // Déploiement unifié & GitOps"
        title="Déploiement Unifié (Charts GitOps)"
        description="Un dépôt, un chart Helm unifié et une configuration par environnement. Inspectez les surcharges, comparez Git au cluster et promouvez REC vers PROD en toute sécurité."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {activeProject.name}
            </Badge>
            <Badge tone="indigo" mono>
              chart {chartVersion}
            </Badge>
            <Badge tone="slate" mono>
              main
            </Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              icon={<Boxes className="h-4 w-4" />}
              onClick={() => navigate('/components')}
            >
              Composants
            </Button>
            <Button
              variant="primary"
              icon={<ArrowUpRight className="h-4 w-4" />}
              onClick={() => setPromoteTarget(focusComponent)}
            >
              Promouvoir REC → PROD
            </Button>
          </>
        }
      />

      <GitOpsHeader
        project={activeProject}
        focusComponent={focusComponent}
        onRefresh={() =>
          pushToast({
            kind: 'success',
            title: 'État GitOps actualisé',
            description: `ArgoCD a comparé les ${activeProject.components.length} composants avec pfsv2-toulouse.`,
          })
        }
        onOpenArgo={() =>
          pushToast({
            kind: 'info',
            title: 'ArgoCD · prévisualisation',
            description: `argocd.internal/applications/${activeProject.name}-unified`,
          })
        }
      />

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-600">
            Configuration
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <GitCompareArrows className="h-4 w-4 text-slate-600" />
            Explorateur de charts & values
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="focus-component"
            className="font-mono text-[9px] uppercase tracking-wider text-slate-500"
          >
            Composant focus
          </label>
          <div className="relative">
            <select
              id="focus-component"
              value={focusComponent.id}
              onChange={(event) => setFocusId(event.target.value)}
              className="h-8 max-w-64 appearance-none rounded-lg border border-slate-300 bg-white pl-2.5 pr-8 font-mono text-[10px] text-slate-800 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15"
            >
              {activeProject.components.map((component) => (
                <option key={component.id} value={component.id}>
                  {component.name} · {component.version}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>
          <Badge tone="slate" mono>
            REC {rec.version} → PROD {prod.version}
          </Badge>
        </div>
      </div>

      <div className="mb-5 grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <RepoExplorer
          project={activeProject}
          selectedFile={selectedFile}
          onSelectFile={setSelectedFile}
          chartVersion={chartVersion}
          onChartVersionChange={handleChartVersionChange}
        />
        <div className="min-w-0 space-y-4">
          <ValuesComparison
            rows={rows}
            chartVersion={chartVersion}
            componentName={focusComponent.name}
          />
          <YamlPreview
            content={fileContent}
            filePath={selectedFile}
            chartVersion={chartVersion}
          />
        </div>
      </div>

      <SyncMatrix
        components={activeProject.components}
        onSync={handleSync}
        onPromote={(component) => setPromoteTarget(component)}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/30 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] text-slate-500">
          <Layers3 className="h-3.5 w-3.5 text-indigo-600" />
          Source de vérité : Git. Toute dérive cluster est détectée et peut être
          auto-réparée par ArgoCD.
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={() =>
              pushToast({
                kind: 'info',
                title: 'Diff recalculé',
                description: 'Comparaison Git → cluster planifiée pour tous les composants.',
              })
            }
          >
            Recalculer le diff
          </Button>
          <span
            className={cn(
              'font-mono text-[9px]',
              activeProject.components.every(
                (component) => component.gitops.syncStatus === 'Synced',
              )
                ? 'text-emerald-700'
                : 'text-amber-700',
            )}
          >
            {activeProject.components.filter((component) => component.gitops.syncStatus === 'Synced').length}/
            {activeProject.components.length} synced
          </span>
        </div>
      </div>

      <PromoteModal
        open={Boolean(promoteTarget)}
        component={promoteTarget}
        chartVersion={chartVersion}
        onClose={() => setPromoteTarget(null)}
      />
    </div>
  )
}
