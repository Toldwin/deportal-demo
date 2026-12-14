import { useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  GitBranch,
  KeyRound,
  Layers3,
  Server,
  Shield,
  Sparkles,
  User,
} from 'lucide-react'
import type {
  CreateProjectInput,
  HostingZone,
  ProjectCriticality,
  SquadName,
} from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { cn, kebabCase, SQUAD_SLUGS } from '../../lib/format'

interface ProjectFormProps {
  onSubmit: (input: CreateProjectInput) => void
  onCancel: () => void
}

interface FormErrors {
  name?: string
  lead?: string
}

const inputClass =
  'h-10 w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15'

const selectClass =
  'h-10 w-full appearance-none rounded-lg border border-slate-300 bg-slate-50/70 px-3 pr-9 text-sm text-slate-900 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15'

const labelClass =
  'mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-700'

const squads: SquadName[] = ['Squad Paiement', 'Squad Socle', 'Squad Data']
const criticalities: ProjectCriticality[] = ['Critique', 'Standard', 'Expérimental']
const zones: HostingZone[] = ['Zone Privée PFSv2', 'Zone Exposée']

function softKebab(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .slice(0, 48)
}

export function ProjectForm({ onSubmit, onCancel }: ProjectFormProps) {
  const [form, setForm] = useState<CreateProjectInput>({
    name: '',
    squad: 'Squad Paiement',
    lead: '',
    criticality: 'Standard',
    hostingZone: 'Zone Privée PFSv2',
  })
  const [errors, setErrors] = useState<FormErrors>({})

  const slug = kebabCase(form.name) || 'mon-projet'
  const group = SQUAD_SLUGS[form.squad]
  const graph = useMemo(() => {
    return {
      repo: `gitlab.internal/${group}/${slug}-infra`,
      namespaces: [`ns-${slug}-dev`, `ns-${slug}-rec`, `ns-${slug}-prod`],
      vault: `vault/pfsv2/${slug}`,
      grafana: `grafana.internal/d/pfsv2-${slug}`,
    }
  }, [group, slug])

  const update = <Key extends keyof CreateProjectInput>(
    key: Key,
    value: CreateProjectInput[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (key === 'name' || key === 'lead') {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (kebabCase(form.name).length < 3) {
      nextErrors.name = 'Le nom doit contenir au moins 3 caractères alphanumériques.'
    }
    if (!form.lead.trim()) {
      nextErrors.lead = 'Le responsable technique est obligatoire.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit({ ...form, name: kebabCase(form.name), lead: form.lead.trim() })
  }

  return (
    <Card className="overflow-hidden border-cyan-500/20">
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-gradient-to-r from-cyan-500/[0.06] to-indigo-500/[0.03] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-600/10 text-cyan-700">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Nouveau projet · Golden Path
            </h2>
            <p className="mt-0.5 font-mono text-[10px] text-slate-500">
              PROJECT-AS-A-PRODUCT / PROVISIONING-V2
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-500">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-600/15 font-mono text-[9px] text-cyan-700">
            1
          </span>
          Identité
          <span className="h-px w-5 bg-slate-200" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 font-mono text-[9px] text-slate-500">
            2
          </span>
          Provisionnement
          <span className="h-px w-5 bg-slate-200" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 font-mono text-[9px] text-slate-500">
            3
          </span>
          Prêt
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6" noValidate>
          <div>
            <label htmlFor="project-name" className={labelClass}>
              <Building2 className="h-3.5 w-3.5 text-cyan-600" />
              Nom du projet
              <span className="font-mono text-[9px] font-normal uppercase tracking-wider text-slate-500">
                kebab-case auto
              </span>
            </label>
            <input
              id="project-name"
              value={form.name}
              onChange={(event) => update('name', softKebab(event.target.value))}
              onBlur={() => update('name', kebabCase(form.name))}
              placeholder="facturation-cloud"
              autoComplete="off"
              className={cn(
                inputClass,
                'font-mono',
                errors.name && 'border-rose-500/60 focus:border-rose-400',
              )}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'project-name-error' : 'project-name-help'}
            />
            {errors.name ? (
              <p id="project-name-error" className="mt-1.5 text-[11px] text-rose-700">
                {errors.name}
              </p>
            ) : (
              <p id="project-name-help" className="mt-1.5 font-mono text-[10px] text-slate-500">
                slug : <span className="text-cyan-700/90">{slug}</span> · 48 caractères max
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-squad" className={labelClass}>
                <User className="h-3.5 w-3.5 text-indigo-700" />
                Code Tribu / Équipe
              </label>
              <div className="relative">
                <select
                  id="project-squad"
                  value={form.squad}
                  onChange={(event) => update('squad', event.target.value as SquadName)}
                  className={selectClass}
                >
                  {squads.map((squad) => (
                    <option key={squad} value={squad}>
                      {squad}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
            <div>
              <label htmlFor="project-lead" className={labelClass}>
                <User className="h-3.5 w-3.5 text-indigo-700" />
                Responsable technique
              </label>
              <input
                id="project-lead"
                value={form.lead}
                onChange={(event) => update('lead', event.target.value)}
                placeholder="Prénom Nom"
                className={cn(
                  inputClass,
                  errors.lead && 'border-rose-500/60 focus:border-rose-400',
                )}
                aria-invalid={Boolean(errors.lead)}
                aria-describedby={errors.lead ? 'project-lead-error' : undefined}
              />
              {errors.lead && (
                <p id="project-lead-error" className="mt-1.5 text-[11px] text-rose-700">
                  {errors.lead}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-criticality" className={labelClass}>
                <Shield className="h-3.5 w-3.5 text-amber-700" />
                Criticité
              </label>
              <div className="relative">
                <select
                  id="project-criticality"
                  value={form.criticality}
                  onChange={(event) =>
                    update('criticality', event.target.value as ProjectCriticality)
                  }
                  className={selectClass}
                >
                  {criticalities.map((criticality) => (
                    <option key={criticality} value={criticality}>
                      {criticality}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
            <div>
              <label htmlFor="project-zone" className={labelClass}>
                <Server className="h-3.5 w-3.5 text-cyan-700" />
                Zone d’hébergement
              </label>
              <div className="relative">
                <select
                  id="project-zone"
                  value={form.hostingZone}
                  onChange={(event) =>
                    update('hostingZone', event.target.value as HostingZone)
                  }
                  className={selectClass}
                >
                  {zones.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/40 p-3">
            <p className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
              <Check className="h-3.5 w-3.5 text-emerald-700" />
              Le Golden Path provisionne automatiquement
            </p>
            <ul className="mt-2 grid gap-1.5 text-[10px] text-slate-500 sm:grid-cols-2">
              <li>· 2 dépôts Git privés</li>
              <li>· 3 namespaces Kubernetes</li>
              <li>· Vault, secrets et policies</li>
              <li>· Dashboard + alerting de base</li>
              <li>· Application ArgoCD unifiée</li>
              <li>· Pipeline CI/CD sécurisé</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <Button variant="ghost" onClick={onCancel}>
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              icon={<Sparkles className="h-4 w-4" />}
            >
              Provisionner le projet
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </form>

        <div className="border-t border-slate-200 bg-slate-50/35 p-5 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-600">
                Preview · temps réel
              </p>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">
                Ce qui sera provisionné
              </h3>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2 py-1 font-mono text-[9px] text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              LIVE
            </span>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                <GitBranch className="h-3.5 w-3.5 text-cyan-700" />
                Arborescence Git
              </div>
              <div className="mt-2.5 space-y-0.5 font-mono text-[10px] leading-relaxed text-slate-500">
                <p className="text-slate-600">gitlab.internal/</p>
                <p className="pl-3">└─ {group}/</p>
                <p className="pl-6 text-cyan-700">├─ {slug}-infra</p>
                <p className="pl-6">├─ {slug}-ihm</p>
                <p className="pl-6">└─ {slug}-api</p>
              </div>
              <p className="mt-2 truncate rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[9px] text-cyan-700/90">
                {graph.repo}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                  <Layers3 className="h-3.5 w-3.5 text-indigo-700" />
                  Namespaces Kubernetes
                </div>
                <Badge tone="indigo" mono>
                  PFSv2
                </Badge>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {graph.namespaces.map((namespace) => (
                  <span
                    key={namespace}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[9px] text-slate-700"
                  >
                    {namespace}
                  </span>
                ))}
              </div>
              <p className="mt-2 font-mono text-[9px] text-slate-500">
                quota : 4 CPU · 8 Gi · NetworkPolicy deny-all
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                <KeyRound className="h-3.5 w-3.5 text-amber-700" />
                Coffre Vault & secrets
              </div>
              <p className="mt-2 truncate rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[9px] text-amber-700/90">
                {graph.vault}
              </p>
              <p className="mt-1.5 font-mono text-[9px] text-slate-500">
                dev/ · rec/ · prod/ · 6 secrets · rotation 30 j
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                <Activity className="h-3.5 w-3.5 text-emerald-700" />
                Observabilité
              </div>
              <p className="mt-2 truncate rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[9px] text-emerald-700/90">
                {graph.grafana}
              </p>
              <p className="mt-1.5 font-mono text-[9px] text-slate-500">
                golden signals · logs Loki · alertes Squad
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="cyan">ArgoCD</Badge>
            <Badge tone="indigo">Vault</Badge>
            <Badge tone="emerald">CI/CD</Badge>
            <Badge tone="amber">{form.criticality}</Badge>
            <Badge tone="slate">{form.hostingZone.replace('Zone ', '')}</Badge>
          </div>
        </div>
      </div>
    </Card>
  )
}
