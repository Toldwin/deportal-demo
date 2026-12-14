import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  RefreshCw,
  Server,
  Workflow,
} from 'lucide-react'
import type { Component, Project } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { getEnvironment } from '../../lib/deploy'

interface GitOpsHeaderProps {
  project: Project
  focusComponent: Component
  onRefresh: () => void
  onOpenArgo: () => void
}

export function GitOpsHeader({
  project,
  focusComponent,
  onRefresh,
  onOpenArgo,
}: GitOpsHeaderProps) {
  const prod = getEnvironment(focusComponent, 'prod')
  return (
    <Card className="relative mb-5 overflow-hidden">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-cyan-400/40" />
      <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/20 to-cyan-500/10 text-indigo-700">
            <Workflow className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Dépôt de déploiement unifié
              </h2>
              <Badge tone="indigo" mono>
                GitOps
              </Badge>
              <Badge tone="emerald" dot>
                Synchronisé il y a {project.gitops.lastSyncMinutes} min
              </Badge>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-600">
              <span className="truncate">{project.gitops.repo}</span>
              <Badge tone="slate" mono>
                <GitBranch className="h-2.5 w-2.5" />
                {project.gitops.branch}
              </Badge>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <GitCommitHorizontal className="h-3 w-3" />
                main@4a9e0c1 · {"chore(gitops): promote "}
                {focusComponent.name}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock3 className="h-3 w-3" />
                ArgoCD · auto-sync activé
              </span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<ExternalLink className="h-3.5 w-3.5" />}
            onClick={onOpenArgo}
          >
            Ouvrir ArgoCD
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={onRefresh}
          >
            Rafraîchir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-4 sm:divide-y-0">
        {[
          {
            label: 'Application ArgoCD',
            value: `${project.name}-unified`,
            icon: Workflow,
            tone: 'text-indigo-700',
          },
          {
            label: 'Chart unifié',
            value: project.gitops.chartVersion,
            icon: CheckCircle2,
            tone: 'text-emerald-700',
          },
          {
            label: 'Cluster cible',
            value: 'pfsv2-toulouse',
            icon: Server,
            tone: 'text-cyan-700',
          },
          {
            label: 'Image PROD live',
            value: `${focusComponent.name}:${prod.version}`,
            icon: GitBranch,
            tone: 'text-amber-700',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="flex items-center gap-2.5 px-4 py-3">
              <Icon className={`h-3.5 w-3.5 shrink-0 ${item.tone}`} />
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-slate-800">
                  {item.value}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
