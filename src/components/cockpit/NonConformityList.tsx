import { useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Filter,
  GitPullRequest,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { Component, NcSeverity, NonConformity } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { cn, ENV_LABELS, severityRank } from '../../lib/format'
import { ncTone } from '../../lib/status'

interface NonConformityListProps {
  component: Component
  onGenerateMr: (ncId: string) => void
}

type FilterValue = 'all' | NcSeverity

const severities: NcSeverity[] = ['Bloquant', 'Majeur', 'Mineur']

export function NonConformityList({
  component,
  onGenerateMr,
}: NonConformityListProps) {
  const [filter, setFilter] = useState<FilterValue>('all')
  const [docTarget, setDocTarget] = useState<NonConformity | null>(null)

  const counts = useMemo(() => {
    return {
      all: component.nonConformities.length,
      Bloquant: component.nonConformities.filter((nc) => nc.severity === 'Bloquant').length,
      Majeur: component.nonConformities.filter((nc) => nc.severity === 'Majeur').length,
      Mineur: component.nonConformities.filter((nc) => nc.severity === 'Mineur').length,
    }
  }, [component.nonConformities])

  const sorted = useMemo(() => {
    return [...component.nonConformities]
      .filter((nc) => filter === 'all' || nc.severity === filter)
      .sort((a, b) => severityRank(a.severity) - severityRank(b.severity))
  }, [component.nonConformities, filter])

  if (component.nonConformities.length === 0) {
    return (
      <div className="p-5">
        <div className="flex flex-col items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-800">100% conforme</p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-700/70">
              Aucune non-conformité de gouvernance ou d’architecture détectée sur
              ce composant. Les guardrails plateforme sont respectés.
            </p>
          </div>
          <Badge tone="emerald" icon={<CheckCircle2 className="h-3 w-3" />}>
            Gouvernance OK
          </Badge>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {['Sécurité des en-têtes', 'Ressources Kubernetes', 'Contrat OpenAPI'].map(
            (rule) => (
              <div
                key={rule}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/40 px-3 py-2 text-[10px] text-slate-600"
              >
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                {rule}
                <span className="ml-auto font-mono text-[9px] text-emerald-700/80">OK</span>
              </div>
            ),
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
          <Filter className="h-3 w-3" />
          Filtrer :
        </span>
        {(['all', ...severities] as FilterValue[]).map((value) => {
          const count =
            value === 'all' ? counts.all : counts[value as NcSeverity]
          const active = filter === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(value)}
              className={cn(
                'flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                active
                  ? 'border-cyan-500/40 bg-cyan-600/10 text-cyan-800'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800',
              )}
            >
              {value === 'all' ? 'Tous' : value}
              <span className="font-mono text-[9px] opacity-70">{count}</span>
            </button>
          )
        })}
        <span className="ml-auto font-mono text-[9px] text-slate-500">
          {sorted.length} résultat{sorted.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-2.5">
        {sorted.length === 0 && (
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-slate-500" />
            <p className="text-[11px] text-slate-600">
              Aucune non-conformité pour ce filtre.
            </p>
          </div>
        )}
        {sorted.map((nc) => {
          const created = nc.actionState === 'mr-created'
          return (
            <div
              key={nc.id}
              className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 transition hover:border-slate-300"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="flex shrink-0 items-start gap-2">
                  <span
                    className={cn(
                      'mt-0.5 h-10 w-1 rounded-full',
                      nc.severity === 'Bloquant'
                        ? 'bg-rose-500'
                        : nc.severity === 'Majeur'
                          ? 'bg-amber-500'
                          : 'bg-slate-500',
                    )}
                  />
                  <div>
                    <Badge tone={ncTone(nc.severity)}>{nc.severity}</Badge>
                    <p className="mt-1.5 font-mono text-[9px] text-slate-500">{nc.rule}</p>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-xs font-semibold text-slate-900">{nc.title}</h3>
                    {nc.environment && (
                      <Badge tone="slate" mono>
                        {ENV_LABELS[nc.environment]}
                      </Badge>
                    )}
                    {created && (
                      <Badge tone="emerald" icon={<GitPullRequest className="h-3 w-3" />}>
                        MR ouverte
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                    {nc.explanation}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDocTarget(nc)}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-cyan-700"
                    >
                      <FileText className="h-3 w-3" />
                      Voir la doc
                      <ExternalLink className="h-2.5 w-2.5" />
                    </button>
                    <span className="font-mono text-[9px] text-slate-400">
                      {nc.docUrl}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {created ? (
                    <Button
                      size="sm"
                      variant="success"
                      disabled
                      icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    >
                      MR en revue
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant={nc.severity === 'Bloquant' ? 'danger' : 'secondary'}
                      icon={<GitPullRequest className="h-3.5 w-3.5" />}
                      onClick={() => onGenerateMr(nc.id)}
                    >
                      Générer MR de correction
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDocTarget(nc)}
                    icon={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    Doc
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        open={Boolean(docTarget)}
        onClose={() => setDocTarget(null)}
        size="md"
        title={
          docTarget ? (
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-700" />
              Documentation · {docTarget.rule}
            </span>
          ) : (
            'Documentation'
          )
        }
        description="Règle de gouvernance plateforme et remédiation guidée."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDocTarget(null)}>
              Fermer
            </Button>
            {docTarget && docTarget.actionState === 'open' && (
              <Button
                variant="primary"
                icon={<GitPullRequest className="h-4 w-4" />}
                onClick={() => {
                  onGenerateMr(docTarget.id)
                  setDocTarget(null)
                }}
              >
                Générer la MR de correction
              </Button>
            )}
          </>
        }
      >
        {docTarget && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={ncTone(docTarget.severity)}>{docTarget.severity}</Badge>
              <Badge tone="slate" mono>
                {docTarget.rule}
              </Badge>
              {docTarget.environment && (
                <Badge tone="cyan" mono>
                  env {ENV_LABELS[docTarget.environment]}
                </Badge>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{docTarget.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {docTarget.explanation}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <p className="text-[10px] font-medium text-slate-700">Référence</p>
              <p className="mt-1 break-all font-mono text-[10px] text-cyan-700/90">
                {docTarget.docUrl}
              </p>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
                <Sparkles className="h-3 w-3 text-cyan-700" />
                Remédiation guidée
              </p>
              <ol className="space-y-1.5">
                {[
                  'Appliquer la politique de la plateforme dans le manifeste ou la configuration.',
                  'Générer la Merge Request depuis le portail : la branche et le pipeline sont préparés.',
                  'Faire valider par le propriétaire du composant puis merger sur main.',
                  'Vérifier la disparition de l’alerte au prochain scan de conformité.',
                ].map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-2 rounded-md border border-slate-200 bg-white/40 px-2.5 py-2 text-[10px] text-slate-600"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-[8px] text-cyan-700">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-[10px] text-slate-500">
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-cyan-700" />
              La MR sera créée sur le dépôt{' '}
              <span className="font-mono text-slate-700">{component.links.git}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
