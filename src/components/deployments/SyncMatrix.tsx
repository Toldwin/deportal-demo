import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Loader2,
  MonitorSmartphone,
  RefreshCw,
  Server,
  ServerCog,
} from 'lucide-react'
import type { Component } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, SectionHeader } from '../ui/Card'
import { cn } from '../../lib/format'
import { getEnvironment } from '../../lib/deploy'
import { syncLabel, syncTone } from '../../lib/status'
import { usePortal } from '../../store/PortalProvider'

interface SyncMatrixProps {
  components: Component[]
  onSync: (component: Component) => void
  onPromote: (component: Component) => void
}

export function SyncMatrix({ components, onSync, onPromote }: SyncMatrixProps) {
  const { pushToast } = usePortal()
  const synced = components.filter(
    (component) => component.gitops.syncStatus === 'Synced',
  ).length
  const drift = components.filter(
    (component) => component.gitops.syncStatus === 'OutOfSync',
  ).length
  const progressing = components.filter(
    (component) => component.gitops.syncStatus === 'Progressing',
  ).length

  return (
    <Card className="overflow-hidden">
      <SectionHeader
        eyebrow="Section GitOps · matrice"
        title="Synchronisation & promotion"
        description="État Git (désiré) vs cluster PFSv2 (réel) pour chaque composant du projet. Les dérives peuvent être synchronisées et promues vers PROD."
        right={
          <>
            <Badge tone="emerald" dot>
              {synced} synced
            </Badge>
            <Badge tone={drift > 0 ? 'rose' : 'slate'} dot>
              {drift} dérive{drift > 1 ? 's' : ''}
            </Badge>
            <Badge tone={progressing > 0 ? 'amber' : 'slate'} dot>
              {progressing} progressing
            </Badge>
          </>
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/40 text-[9px] uppercase tracking-wider text-slate-500">
              <th className="px-5 py-2.5 font-medium">Composant</th>
              <th className="px-3 py-2.5 font-medium">Révision Git</th>
              <th className="px-3 py-2.5 font-medium">Désiré / Live</th>
              <th className="px-3 py-2.5 font-medium">Cluster</th>
              <th className="px-3 py-2.5 font-medium">Synchronisation</th>
              <th className="px-3 py-2.5 font-medium">Dernier sync</th>
              <th className="px-5 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {components.map((component) => {
              const isAngular = component.type === 'angular'
              const TypeIcon = isAngular ? MonitorSmartphone : ServerCog
              const status = component.gitops.syncStatus
              const rec = getEnvironment(component, 'rec')
              const prod = getEnvironment(component, 'prod')
              return (
                <tr
                  key={component.id}
                  className="transition hover:bg-slate-100/60"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                          isAngular
                            ? 'border-cyan-500/20 bg-cyan-600/[0.07] text-cyan-700'
                            : 'border-indigo-500/20 bg-indigo-500/[0.07] text-indigo-700',
                        )}
                      >
                        <TypeIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] font-medium text-slate-800">
                          {component.name}
                        </p>
                        <p className="mt-0.5 text-[9px] text-slate-500">
                          {component.stack}
                        </p>
                        {component.gitops.drift && (
                          <p className="mt-1 flex max-w-xs items-start gap-1 text-[9px] leading-relaxed text-rose-700/90">
                            <AlertTriangle className="mt-0.5 h-2.5 w-2.5 shrink-0" />
                            {component.gitops.drift}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-slate-700">
                      <GitBranch className="h-3 w-3 text-slate-500" />
                      {component.branch}@{component.commit}
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] text-slate-400">
                      charts/unified-app
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-mono text-[10px] text-slate-700">
                      {component.gitops.desiredVersion}
                      <span className="mx-1 text-slate-400">/</span>
                      <span
                        className={cn(
                          component.gitops.liveVersion ===
                            component.gitops.desiredVersion
                            ? 'text-emerald-700'
                            : 'text-rose-700',
                        )}
                      >
                        {component.gitops.liveVersion}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] text-slate-400">
                      prod · {prod.version}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="flex items-center gap-1.5 font-mono text-[9px] text-slate-600">
                      <Server className="h-3 w-3 text-slate-500" />
                      pfsv2
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] text-slate-400">
                      ns-{component.name}-prod
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={syncTone(status)} dot>
                      {syncLabel(status)}
                    </Badge>
                    <p className="mt-1 font-mono text-[8px] text-slate-400">
                      ArgoCD · health{' '}
                      {status === 'Synced' ? 'Healthy' : status === 'OutOfSync' ? 'Degraded' : 'Progressing'}
                    </p>
                  </td>
                  <td className="px-3 py-3 font-mono text-[9px] text-slate-500">
                    {component.gitops.lastSync}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {status === 'Synced' ? (
                        <span className="flex items-center gap-1 text-[9px] text-emerald-700/80">
                          <CheckCircle2 className="h-3 w-3" />
                          à jour
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={status === 'Progressing'}
                          disabled={status === 'Progressing'}
                          onClick={() => onSync(component)}
                          icon={
                            status === 'Progressing' ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3 w-3" />
                            )
                          }
                        >
                          {status === 'Progressing' ? 'Sync…' : 'Synchroniser'}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onPromote(component)}
                        icon={<ArrowUpRight className="h-3 w-3" />}
                        title={`Promouvoir ${rec.version} REC → PROD ${prod.version}`}
                      >
                        REC → PROD
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3">
        <p className="flex items-center gap-2 text-[9px] text-slate-500">
          <RefreshCw className="h-3 w-3 text-cyan-700" />
          ArgoCD auto-sync activé · self-heal et prune
        </p>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            pushToast({
              kind: 'info',
              title: 'Comparaison Git ↔ cluster',
              description:
                'ArgoCD a recalculé le diff pour les composants du projet à l’instant.',
            })
          }
        >
          Recalculer le diff
        </Button>
      </div>
    </Card>
  )
}
