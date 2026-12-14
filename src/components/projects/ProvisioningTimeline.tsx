import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Circle,
  GitBranch,
  KeyRound,
  Layers3,
  Loader2,
  PartyPopper,
  Rocket,
  ShieldCheck,
} from 'lucide-react'
import type { CreateProjectInput } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { kebabCase, SQUAD_SLUGS } from '../../lib/format'

interface ProvisioningTimelineProps {
  open: boolean
  input: CreateProjectInput | null
  onComplete: () => void
  onClose: () => void
  onOpenComponents: () => void
}

const steps = [
  {
    title: 'Création groupes & dépôts Git',
    icon: GitBranch,
    detail: 'Groupe GitLab, dépôt infra et protections de branche',
  },
  {
    title: 'Initialisation Namespaces K8S',
    icon: Layers3,
    detail: 'Quotas, NetworkPolicy et ArgoCD Application',
  },
  {
    title: 'Injection secrets Vault',
    icon: KeyRound,
    detail: 'Coffre projet, policies et rotation des secrets',
  },
  {
    title: 'Projet prêt',
    icon: ShieldCheck,
    detail: 'Tableau de bord, alerting et hooks CI/CD actifs',
  },
]

export function ProvisioningTimeline({
  open,
  input,
  onComplete,
  onClose,
  onOpenComponents,
}: ProvisioningTimelineProps) {
  const [done, setDone] = useState(0)
  const [finished, setFinished] = useState(false)
  const completedRef = useRef(false)

  const slug = input ? kebabCase(input.name) || 'mon-projet' : 'mon-projet'
  const group = input ? SQUAD_SLUGS[input.squad] : 'squad-paiement'

  useEffect(() => {
    if (!open) return
    setDone(0)
    setFinished(false)
    completedRef.current = false
    const timers = steps.map((_, index) =>
      window.setTimeout(() => setDone(index + 1), 780 * (index + 1)),
    )
    const finalTimer = window.setTimeout(() => setFinished(true), 780 * steps.length + 240)
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      window.clearTimeout(finalTimer)
    }
  }, [open])

  useEffect(() => {
    if (!open || done < steps.length || completedRef.current) return
    completedRef.current = true
    onComplete()
  }, [done, open, onComplete])

  const percent = Math.round((done / steps.length) * 100)
  const handleClose = () => {
    if (!finished) return
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      hideClose={!finished}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          {finished ? (
            <PartyPopper className="h-4 w-4 text-emerald-700" />
          ) : (
            <Rocket className="h-4 w-4 animate-pulse text-cyan-700" />
          )}
          {finished ? 'Projet provisionné' : 'Provisionnement en cours'}
        </span>
      }
      description={
        finished ? (
          <span>
            <span className="font-mono text-cyan-700">{slug}</span> est prêt. Tous
            les guardrails plateforme sont actifs.
          </span>
        ) : (
          <span>
            Golden Path appliqué au projet{' '}
            <span className="font-mono text-cyan-700">{slug}</span> — ne fermez pas
            cette fenêtre.
          </span>
        )
      }
      footer={
        finished ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Rester sur le catalogue
            </Button>
            <Button
              variant="primary"
              onClick={onOpenComponents}
              icon={<Layers3 className="h-4 w-4" />}
            >
              Voir les composants
            </Button>
          </>
        ) : (
          <Button variant="secondary" loading disabled>
            Provisionnement en cours…
          </Button>
        )
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan" mono>
                {group}
              </Badge>
              <Badge tone="slate">{input?.criticality ?? 'Standard'}</Badge>
              <Badge tone="indigo">{input?.hostingZone ?? 'Zone Privée PFSv2'}</Badge>
            </div>
            <span className="font-mono text-[11px] text-cyan-700">
              {Math.min(done, steps.length)}/{steps.length}
            </span>
          </div>
          <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-cyan-500 to-indigo-400 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
            {!finished && (
              <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)] bg-[length:200px_100%]" />
            )}
          </div>
          <p className="mt-2 font-mono text-[10px] text-slate-500">
            {finished
              ? '✓ Tous les composants plateforme sont opérationnels'
              : `application du Golden Path · ${percent}%`}
          </p>
        </div>

        <ol className="space-y-2">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isDone = index < done
            const isRunning = index === done && !finished
            return (
              <li
                key={step.title}
                className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 transition-all ${
                  isDone
                    ? 'border-emerald-500/20 bg-emerald-500/[0.045]'
                    : isRunning
                      ? 'border-cyan-500/30 bg-cyan-600/[0.055] shadow-glow-sm'
                      : 'border-slate-200 bg-white/40 opacity-60'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    isDone
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                      : isRunning
                        ? 'border-cyan-500/30 bg-cyan-600/10 text-cyan-700'
                        : 'border-slate-300 bg-slate-100/50 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-medium ${
                      isDone || isRunning ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {step.detail}
                  </p>
                </div>
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                ) : isRunning ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-700" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
              </li>
            )
          })}
        </ol>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[10px] leading-relaxed text-slate-500">
          <p className="text-slate-400">devportal@platform:~$</p>
          <p className="text-cyan-700/90">
            devportal provision --project {slug} --squad {group} --cluster pfsv2
          </p>
          {done >= 1 && (
            <p className="text-emerald-700/90">
              ✓ groupe {group} et dépôts Git créés
            </p>
          )}
          {done >= 2 && (
            <p className="text-emerald-700/90">
              ✓ namespaces ns-{slug}-dev, ns-{slug}-rec, ns-{slug}-prod
            </p>
          )}
          {done >= 3 && (
            <p className="text-emerald-700/90">
              ✓ secrets Vault injectés · policy squad-{group.replace('squad-', '')}
            </p>
          )}
          {done >= 4 && (
            <p className="text-emerald-700/90">
              ✓ dashboard grafana.internal/d/pfsv2-{slug} · hooks CI/CD actifs
            </p>
          )}
          {finished && (
            <p className="mt-1 text-emerald-700">
              Projet prêt en 3.1 s · aucune action manuelle requise.
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
