import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  GitPullRequest,
  Layers,
  Package,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { Component, CveSeverity } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { cn, cveSeverityRank } from '../../lib/format'
import { cveTone } from '../../lib/status'

interface CveTableProps {
  component: Component
  onGenerateMr: (cveId: string) => void
}

const severities: CveSeverity[] = ['Critique', 'Élevée', 'Moyenne', 'Faible']

const severityIcons = {
  Critique: ShieldAlert,
  Élevée: ShieldAlert,
  Moyenne: ShieldAlert,
  Faible: ShieldCheck,
}

export function CveTable({ component, onGenerateMr }: CveTableProps) {
  const [filter, setFilter] = useState<CveSeverity | 'all'>('all')

  const counts = useMemo(
    () =>
      Object.fromEntries(
        severities.map((severity) => [
          severity,
          component.cves.filter((cve) => cve.severity === severity).length,
        ]),
      ) as Record<CveSeverity, number>,
    [component.cves],
  )

  const rows = useMemo(() => {
    return [...component.cves]
      .filter((cve) => filter === 'all' || cve.severity === filter)
      .sort((a, b) => cveSeverityRank(a.severity) - cveSeverityRank(b.severity))
  }, [component.cves, filter])

  return (
    <div className="p-5">
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {severities.map((severity) => {
          const Icon = severityIcons[severity]
          const active = filter === severity
          return (
            <button
              key={severity}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(active ? 'all' : severity)}
              className={cn(
                'group rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                active
                  ? 'border-cyan-500/40 bg-cyan-600/[0.07]'
                  : 'border-slate-200 bg-slate-50/45 hover:border-slate-300',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-medium uppercase tracking-wider text-slate-500">
                  {severity}
                </span>
                <Icon
                  className={cn(
                    'h-3.5 w-3.5',
                    severity === 'Critique'
                      ? 'text-rose-700'
                      : severity === 'Élevée'
                        ? 'text-amber-700'
                        : severity === 'Moyenne'
                          ? 'text-cyan-700'
                          : 'text-slate-600',
                  )}
                />
              </div>
              <p
                className={cn(
                  'mt-1.5 font-mono text-xl font-semibold',
                  counts[severity] > 0
                    ? severity === 'Critique'
                      ? 'text-rose-700'
                      : severity === 'Élevée'
                        ? 'text-amber-700'
                        : severity === 'Moyenne'
                          ? 'text-cyan-700'
                          : 'text-slate-700'
                    : 'text-slate-400',
                )}
              >
                {counts[severity]}
              </p>
              <p className="text-[9px] text-slate-400">
                {severity === 'Critique'
                  ? 'correction immédiate'
                  : severity === 'Élevée'
                    ? 'sous 7 jours'
                    : severity === 'Moyenne'
                      ? 'sous 30 jours'
                      : 'backlog'}
              </p>
            </button>
          )
        })}
      </div>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-[10px] font-medium text-slate-700">
            Détail des vulnérabilités
          </p>
          <Badge tone="slate" mono>
            {component.cves.length} total
          </Badge>
          {filter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="text-[9px] text-cyan-700 underline decoration-cyan-500/40 underline-offset-2"
            >
              effacer le filtre
            </button>
          )}
        </div>
        <span className="font-mono text-[9px] text-slate-500">
          dernier scan · il y a 2 h · Trivy + Renovate
        </span>
      </div>

      {component.cves.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Aucune vulnérabilité connue
            </p>
            <p className="mt-0.5 text-[10px] text-emerald-700/70">
              Le dernier scan n’a remonté aucun CVE sur les dépendances ni sur
              l’image de base.
            </p>
          </div>
          <Badge tone="emerald" className="ml-auto" dot>
            clean
          </Badge>
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-center text-[11px] text-slate-500">
          Aucune CVE pour la sévérité sélectionnée.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5 font-medium">CVE / Sévérité</th>
                <th className="px-3 py-2.5 font-medium">Package affecté</th>
                <th className="px-3 py-2.5 font-medium">Couche</th>
                <th className="px-3 py-2.5 font-medium">Version</th>
                <th className="px-3 py-2.5 font-medium">Correctif</th>
                <th className="px-3 py-2.5 font-medium">CVSS</th>
                <th className="px-3 py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {rows.map((cve) => (
                <tr
                  key={cve.id}
                  className="transition hover:bg-slate-100/60"
                >
                  <td className="px-3 py-3">
                    <p className="font-mono text-[10px] font-medium text-slate-800">
                      {cve.id}
                    </p>
                    <div className="mt-1">
                      <Badge tone={cveTone(cve.severity)}>{cve.severity}</Badge>
                    </div>
                  </td>
                  <td className="max-w-[260px] px-3 py-3">
                    <p className="flex items-start gap-1.5 font-mono text-[10px] leading-relaxed text-slate-700">
                      <Package className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
                      <span className="break-all">{cve.package}</span>
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] text-slate-600">
                      <Layers className="h-2.5 w-2.5" />
                      {cve.layer}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-[10px] text-slate-600">
                    {cve.currentVersion}
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded border border-emerald-500/20 bg-emerald-500/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-emerald-700">
                      {cve.fixedVersion}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        'font-mono text-[10px]',
                        cve.cvss >= 9
                          ? 'text-rose-700'
                          : cve.cvss >= 7
                            ? 'text-amber-700'
                            : 'text-slate-600',
                      )}
                    >
                      {cve.cvss.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {cve.fixMrCreated ? (
                      <Badge
                        tone="emerald"
                        icon={<CheckCircle2 className="h-3 w-3" />}
                      >
                        MR ouverte
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<GitPullRequest className="h-3.5 w-3.5" />}
                        onClick={() => onGenerateMr(cve.id)}
                      >
                        Créer une MR de bump
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
        <ShieldAlert className="h-3 w-3 text-amber-600" />
        Les CVE critiques bloquent la promotion en PROD selon la policy
        <span className="font-mono text-slate-600">SEC-PROMOTION-01</span>.
      </div>
    </div>
  )
}
