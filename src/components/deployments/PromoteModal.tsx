import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCode2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Loader2,
  Server,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import type { ChartVersion, Component } from '../../types'
import {
  buildPromotionDiff,
  getEnvironment,
  promotionBranch,
  promotionTitle,
} from '../../lib/deploy'
import { usePortal } from '../../store/PortalProvider'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { cn, formatMemory } from '../../lib/format'
import { countCves } from '../../lib/status'

interface PromoteModalProps {
  open: boolean
  component: Component | null
  chartVersion: ChartVersion
  onClose: () => void
}

type Phase = 'review' | 'creating' | 'created'

const diffStyles = {
  add: 'bg-emerald-500/[0.09] text-emerald-700',
  remove: 'bg-rose-500/[0.09] text-rose-700',
  hunk: 'bg-cyan-600/[0.06] text-cyan-700',
  meta: 'text-slate-500 italic',
  context: 'text-slate-600',
}

const diffPrefix = {
  add: '+',
  remove: '-',
  hunk: '@@',
  meta: '#',
  context: ' ',
}

export function PromoteModal({
  open,
  component,
  chartVersion,
  onClose,
}: PromoteModalProps) {
  const { pushToast } = usePortal()
  const [phase, setPhase] = useState<Phase>('review')
  const [mrNumber, setMrNumber] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!open) return
    setPhase('review')
    setMrNumber(null)
  }, [open, component?.id])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleClose = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    onClose()
  }

  if (!component) return null

  const rec = getEnvironment(component, 'rec')
  const prod = getEnvironment(component, 'prod')
  const criticalCves = countCves(component, 'Critique')
  const diff = buildPromotionDiff(component)
  const additions = diff.filter((line) => line.type === 'add').length
  const deletions = diff.filter((line) => line.type === 'remove').length
  const branch = promotionBranch(component)

  const handleCreate = () => {
    setPhase('creating')
    const nextNumber = 480 + Math.floor(Math.random() * 20)
    timerRef.current = window.setTimeout(() => {
      setMrNumber(nextNumber)
      setPhase('created')
      pushToast({
        kind: 'success',
        title: `Merge Request GitOps !${nextNumber} créée`,
        description: `${component.name} · REC ${rec.version} → PROD · pipeline de validation lancé.`,
      })
    }, 1500)
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="xl"
      title={
        phase === 'created' ? (
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            Merge Request GitOps créée
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <GitPullRequest className="h-4 w-4 text-cyan-700" />
            Promouvoir {component.name} · REC → PROD
          </span>
        )
      }
      description={
        phase === 'created'
          ? 'La Merge Request simulée est ouverte sur le dépôt de déploiement unifié. La promotion sera appliquée après merge et sync ArgoCD.'
          : 'Vérifiez le diff YAML généré depuis les values REC avant de créer la Merge Request GitOps.'
      }
      footer={
        phase === 'created' ? (
          <>
            <Button
              variant="outline"
              onClick={() =>
                pushToast({
                  kind: 'info',
                  title: `MR !${mrNumber} — prévisualisation`,
                  description: 'La MR GitLab s’ouvrirait dans un nouvel onglet.',
                })
              }
            >
              Voir la MR (simulé)
            </Button>
            <Button variant="primary" onClick={handleClose}>
              Fermer
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={handleClose} disabled={phase === 'creating'}>
              Annuler
            </Button>
            <Button
              variant="primary"
              loading={phase === 'creating'}
              onClick={handleCreate}
              icon={<GitMerge className="h-4 w-4" />}
            >
              {phase === 'creating'
                ? 'Création de la MR…'
                : 'Créer la Merge Request GitOps'}
            </Button>
          </>
        )
      }
    >
      {phase === 'created' ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] to-transparent p-5 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-mono text-lg font-semibold text-slate-900">
              !{mrNumber}
            </h3>
            <p className="mt-1 font-mono text-[10px] text-emerald-700/80">
              {promotionTitle(component)}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <Badge tone="emerald" dot>
                pipeline running
              </Badge>
              <Badge tone="slate" mono>
                {branch}
              </Badge>
              <Badge tone="indigo" mono>
                {chartVersion}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50">
            <div className="border-b border-slate-200 px-4 py-2.5 text-[10px] font-medium text-slate-700">
              Activité de la Merge Request
            </div>
            <div className="space-y-0 p-4">
              {[
                { label: 'Branche GitOps créée', detail: branch, done: true },
                {
                  label: 'Diff Helm validé',
                  detail: `helm lint · chart ${chartVersion}`,
                  done: true,
                },
                {
                  label: 'Policy sécurité évaluée',
                  detail:
                    criticalCves > 0
                      ? `${criticalCves} CVE critique · dérogation attachée`
                      : 'aucune CVE critique',
                  done: true,
                },
                {
                  label: 'Pipeline de promotion',
                  detail: 'argocd diff · validation · déploiement',
                  done: false,
                },
              ].map((step, index) => (
                <div key={step.label} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full border',
                        step.done
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                          : 'border-cyan-500/30 bg-cyan-600/10 text-cyan-700',
                      )}
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                    </span>
                    {index < 3 && <span className="h-6 w-px bg-slate-100" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-[11px] text-slate-800">{step.label}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-slate-500">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/40 px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[9px] text-slate-500">
              <Clock3 className="h-3 w-3" />
              ETA pipeline ~ 3 min · reviewers squad plateforme
            </span>
            <span className="font-mono text-[9px] text-cyan-700">
              gitops/promote/* → main
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">Source REC</p>
              <p className="mt-1 font-mono text-sm font-semibold text-indigo-700">
                {rec.version}
              </p>
              <p className="mt-0.5 font-mono text-[8px] text-slate-500">
                {rec.podsReady}/{rec.podsTotal} ready · {formatMemory(rec.memory.limit)}
              </p>
            </div>
            <div className="flex items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-600/[0.04] p-3">
              <div className="text-center">
                <ArrowRight className="mx-auto h-4 w-4 text-cyan-700" />
                <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-cyan-700/80">
                  promotion contrôlée
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">Cible PROD</p>
              <p className="mt-1 font-mono text-sm font-semibold text-emerald-700">
                {prod.version}
              </p>
              <p className="mt-0.5 font-mono text-[8px] text-slate-500">
                {prod.podsReady}/{prod.podsTotal} ready · {formatMemory(prod.memory.limit)}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/40 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <GitBranch className="h-3.5 w-3.5 text-cyan-700" />
              <span className="truncate font-mono text-[10px] text-slate-700">
                {branch}
              </span>
              <Badge tone="slate" mono className="ml-auto">
                → main
              </Badge>
            </div>
            <p className="mt-1.5 font-mono text-[10px] text-slate-600">
              {promotionTitle(component)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[8px] text-slate-500">
              <span className="flex items-center gap-1">
                <FileCode2 className="h-2.5 w-2.5" />
                charts/unified-app/values-prod.yaml
              </span>
              <span className="flex items-center gap-1">
                <Server className="h-2.5 w-2.5" />
                {chartVersion}
              </span>
              <span>reviewers : squad plateforme</span>
            </div>
          </div>

          {criticalCves > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.055] px-3.5 py-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="text-[11px] font-medium text-amber-800">
                  Policy SEC-PROMOTION-01 · dérogation requise
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-amber-700/70">
                  {criticalCves} CVE critique détectée sur le composant. La
                  dérogation Security est automatiquement attachée à la MR de
                  démonstration.
                </p>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
                <FileCode2 className="h-3.5 w-3.5 text-cyan-700" />
                Diff YAML · values-prod.yaml
              </span>
              <div className="flex items-center gap-2 font-mono text-[8px]">
                <span className="text-rose-700">-{deletions}</span>
                <span className="text-emerald-700">+{additions}</span>
                <Badge tone="slate" mono>
                  git diff
                </Badge>
              </div>
            </div>
            <div className="max-h-72 overflow-auto bg-slate-50 py-2 font-mono text-[10px] leading-[1.7]">
              {diff.map((line, index) => (
                <div
                  key={index}
                  className={cn('flex whitespace-pre px-3', diffStyles[line.type])}
                >
                  <span className="w-7 shrink-0 select-none text-slate-300">
                    {diffPrefix[line.type]}
                  </span>
                  <span>{line.text}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-white/50 px-3 py-1.5 font-mono text-[8px] text-slate-500">
              <span>
                {additions} insertion{additions > 1 ? 's' : ''} · {deletions}{' '}
                suppression{deletions > 1 ? 's' : ''}
              </span>
              <span className="flex items-center gap-1 text-emerald-700/80">
                <Sparkles className="h-2.5 w-2.5" />
                diff calculé depuis les values REC
              </span>
            </div>
          </div>

          {phase === 'creating' && (
            <div className="flex items-center gap-2 rounded-lg border border-cyan-500/25 bg-cyan-600/[0.05] px-3.5 py-2.5 text-[10px] text-cyan-800">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Création de la branche, du commit et de la Merge Request GitOps…
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
