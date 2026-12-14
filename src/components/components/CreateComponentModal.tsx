import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  Database,
  GitBranch,
  Globe2,
  MonitorSmartphone,
  Network,
  Radio,
  ServerCog,
  Sparkles,
} from 'lucide-react'
import type {
  ComponentType,
  CreateComponentInput,
  CreateComponentOptions,
  GoldenTemplate,
  Project,
} from '../../types'
import { COMPONENT_OPTIONS, GOLDEN_TEMPLATES } from '../../data/mockData'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { cn, kebabCase } from '../../lib/format'

interface CreateComponentModalProps {
  open: boolean
  project: Project
  onClose: () => void
  onSubmit: (input: CreateComponentInput) => void
}

const optionIcons = {
  apiGateway: Globe2,
  postgresql: Database,
  kafka: Radio,
  cicd: GitBranch,
}

const templateIcons = {
  'angular-spa': MonitorSmartphone,
  'spring-boot': ServerCog,
}

const inputClass =
  'h-10 w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15'

function softKebab(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .slice(0, 48)
}

export function CreateComponentModal({
  open,
  project,
  onClose,
  onSubmit,
}: CreateComponentModalProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<ComponentType>('angular')
  const [owner, setOwner] = useState(project.lead)
  const [options, setOptions] = useState<CreateComponentOptions>({
    apiGateway: false,
    postgresql: false,
    kafka: false,
    cicd: true,
  })
  const [errors, setErrors] = useState<{ name?: string; owner?: string }>({})

  useEffect(() => {
    if (!open) return
    setName('')
    setType('angular')
    setOwner(project.lead)
    setOptions({
      apiGateway: false,
      postgresql: false,
      kafka: false,
      cicd: true,
    })
    setErrors({})
  }, [open, project.id, project.lead])

  const slug = kebabCase(name) || 'mon-composant'
  const template = GOLDEN_TEMPLATES.find((item) =>
    type === 'angular' ? item.id === 'angular-spa' : item.id === 'spring-boot',
  ) as GoldenTemplate

  const toggleOption = (key: keyof CreateComponentOptions) => {
    setOptions((current) => ({ ...current, [key]: !current[key] }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (kebabCase(name).length < 3) {
      nextErrors.name = 'Nom invalide : 3 caractères minimum.'
    }
    if (!owner.trim()) {
      nextErrors.owner = 'Le propriétaire est obligatoire.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit({
      name: kebabCase(name),
      type,
      owner: owner.trim(),
      options,
    })
  }

  const activeOptions = COMPONENT_OPTIONS.filter((option) => options[option.key])

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Créer un composant"
      description={
        <span>
          Golden Template appliqué au projet{' '}
          <span className="font-mono text-cyan-700">{project.name}</span>. Le
          composant sera enregistré dans le catalogue et initialisé par la CI.
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            icon={<Sparkles className="h-4 w-4" />}
          >
            Créer le composant
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-700">
              1. Choisir un Golden Template
            </p>
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
              Template catalog
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Golden Templates">
            {GOLDEN_TEMPLATES.map((item) => {
              const Icon = templateIcons[item.id]
              const selected = type === item.type
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setType(item.type)}
                  className={cn(
                    'relative rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                    selected
                      ? item.accent === 'cyan'
                        ? 'border-cyan-500/50 bg-cyan-600/[0.07] shadow-glow-sm'
                        : 'border-indigo-500/50 bg-indigo-500/[0.07] shadow-glow-sm'
                      : 'border-slate-300/80 bg-white/50 hover:border-slate-400',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg border',
                        item.accent === 'cyan'
                          ? 'border-cyan-500/25 bg-cyan-600/10 text-cyan-700'
                          : 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full border',
                        selected
                          ? 'border-cyan-400 bg-cyan-600 text-white'
                          : 'border-slate-400 text-transparent',
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <h3 className="text-xs font-semibold text-slate-900">{item.name}</h3>
                    <Badge tone={item.accent} mono>
                      {item.version}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                  <ul className="mt-2.5 space-y-1">
                    {item.highlights.slice(0, 3).map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-center gap-1.5 text-[10px] text-slate-500"
                      >
                        <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="component-name" className="mb-1.5 block text-[11px] font-medium text-slate-700">
              Nom du composant
            </label>
            <input
              id="component-name"
              value={name}
              onChange={(event) => {
                setName(softKebab(event.target.value))
                setErrors((current) => ({ ...current, name: undefined }))
              }}
              onBlur={() => setName(kebabCase(name))}
              placeholder={type === 'angular' ? 'ihm-facturation' : 'api-facturation'}
              autoComplete="off"
              className={cn(
                inputClass,
                'font-mono',
                errors.name && 'border-rose-500/60',
              )}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <p className="mt-1.5 text-[11px] text-rose-700">{errors.name}</p>
            ) : (
              <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                slug : <span className="text-cyan-700/90">{slug}</span> · unique dans le projet
              </p>
            )}
          </div>
          <div>
            <label htmlFor="component-owner" className="mb-1.5 block text-[11px] font-medium text-slate-700">
              Propriétaire technique
            </label>
            <input
              id="component-owner"
              value={owner}
              onChange={(event) => {
                setOwner(event.target.value)
                setErrors((current) => ({ ...current, owner: undefined }))
              }}
              placeholder="Prénom Nom"
              className={cn(inputClass, errors.owner && 'border-rose-500/60')}
              aria-invalid={Boolean(errors.owner)}
            />
            {errors.owner && (
              <p className="mt-1.5 text-[11px] text-rose-700">{errors.owner}</p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-700">
              2. Options d’infrastructure
            </p>
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
              {activeOptions.length} sélectionnée{activeOptions.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {COMPONENT_OPTIONS.map((option) => {
              const Icon = optionIcons[option.key]
              const checked = options[option.key]
              return (
                <label
                  key={option.key}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition',
                    checked
                      ? 'border-cyan-500/30 bg-cyan-600/[0.05]'
                      : 'border-slate-200 bg-white/40 hover:border-slate-300',
                  )}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => toggleOption(option.key)}
                  />
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition',
                      checked
                        ? 'border-cyan-400 bg-cyan-600 text-white'
                        : 'border-slate-400 text-transparent',
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-slate-600" />
                      <span className="text-[11px] font-medium text-slate-800">
                        {option.label}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-relaxed text-slate-500">
                      {option.description}
                    </span>
                  </span>
                  <span className="mt-0.5 rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[8px] text-slate-500">
                    {option.badge}
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
              <Network className="h-3.5 w-3.5 text-cyan-700" />
              Aperçu du composant
            </p>
            <Badge tone={type === 'angular' ? 'cyan' : 'indigo'} mono>
              {template.id}
            </Badge>
          </div>
          <div className="mt-2 grid gap-1.5 font-mono text-[10px] text-slate-500 sm:grid-cols-2">
            <p className="truncate">
              repo · <span className="text-slate-700">{project.gitlabGroup}/{slug}</span>
            </p>
            <p className="truncate">
              chart · <span className="text-slate-700">charts/{slug}</span>
            </p>
            <p className="truncate">
              ns · <span className="text-slate-700">ns-{project.name}-dev</span>
            </p>
            <p className="truncate">
              owner · <span className="text-slate-700">{owner || '—'}</span>
            </p>
          </div>
          {activeOptions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeOptions.map((option) => (
                <Badge key={option.key} tone="slate" mono>
                  {option.label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </form>
    </Modal>
  )
}
