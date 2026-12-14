import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Boxes,
  GitBranch,
  LockKeyhole,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import { usePortal } from '../store/PortalProvider'
import { PageHeader } from '../components/layout/PageHeader'
import { IdentityBanner } from '../components/cockpit/IdentityBanner'
import { EnvironmentCard } from '../components/cockpit/EnvironmentCard'
import { NonConformityList } from '../components/cockpit/NonConformityList'
import { CveTable } from '../components/cockpit/CveTable'
import {
  ResourcePreviewModal,
  type ResourceKind,
} from '../components/cockpit/ResourcePreviewModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { ENV_ORDER } from '../lib/format'
import { getEnvironment } from '../lib/deploy'
import {
  countCves,
  environmentTone,
  syncLabel,
  syncTone,
} from '../lib/status'

export function CockpitPage() {
  const {
    activeProject,
    activeComponent,
    restartRollout,
    generateNcMr,
    generateCveMr,
    pushToast,
  } = usePortal()
  const navigate = useNavigate()
  const [resourceKind, setResourceKind] = useState<ResourceKind | null>(null)

  if (!activeComponent) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow="03 // Cockpit contextuel"
          title="Cockpit Composant"
          description="Diagnostic opérationnel, gouvernance et sécurité du composant sélectionné."
        />
        <Card className="overflow-hidden">
          <div className="relative flex flex-col items-center px-6 py-14 text-center">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] text-amber-700 shadow-glow-sm">
              <LockKeyhole className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-base font-semibold text-slate-900">
              Cockpit verrouillé
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Sélectionnez d’abord un composant dans l’onglet{' '}
              <span className="text-slate-800">Composants du Projet</span>. Le
              cockpit s’ouvrira automatiquement sur son contexte.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                onClick={() => navigate('/components')}
                icon={<Boxes className="h-4 w-4" />}
              >
                Choisir un composant
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/projects')}
                icon={<GitBranch className="h-4 w-4" />}
              >
                Changer de projet
              </Button>
            </div>
          </div>
          <div className="grid divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              {
                icon: Workflow,
                title: 'Déploiement PFSv2',
                text: 'Versions, pods, ressources et rollout par environnement.',
              },
              {
                icon: ShieldCheck,
                title: 'Gouvernance',
                text: 'Non-conformités, règles et MR de correction guidées.',
              },
              {
                icon: ShieldAlert,
                title: 'Sécurité',
                text: 'CVE, couches affectées et bump des dépendances.',
              },
            ].map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="flex items-start gap-3 p-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-700">
                      {feature.title}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                      {feature.text}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
        <div className="mt-4">
          <EmptyState
            icon={LockKeyhole}
            title="Aucun composant actif dans le contexte"
            description="Le verrou est une protection du contexte global : il garantit que chaque action du cockpit s’applique au bon composant et au bon projet."
            action={
              <Badge tone="amber" dot>
                Sélectionnez un composant pour déverrouiller
              </Badge>
            }
          />
        </div>
      </div>
    )
  }

  const environments = [...activeComponent.environments].sort(
    (a, b) => ENV_ORDER.indexOf(a.key) - ENV_ORDER.indexOf(b.key),
  )
  const issues = environments.filter(
    (environment) => environmentTone(environment) === 'rose',
  )
  const criticalCves = countCves(activeComponent, 'Critique')
  const openNc = activeComponent.nonConformities.filter(
    (nc) => nc.actionState === 'open',
  ).length
  const prod = getEnvironment(activeComponent, 'prod')

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="03 // Cockpit contextuel"
        title="Cockpit Composant"
        description="Vue opérationnelle unifiée du composant : déploiement Kubernetes, conformité d’architecture et vulnérabilités, avec actions guidées."
        meta={
          <>
            <Badge tone="cyan" mono dot>
              {activeComponent.name}
            </Badge>
            <Badge tone="slate" mono>
              {activeProject.name}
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
                  description: 'Kubernetes, ArgoCD et scanners ont été interrogés à l’instant.',
                })
              }
            >
              Rafraîchir
            </Button>
            <Button
              variant="secondary"
              icon={<GitBranch className="h-4 w-4" />}
              onClick={() => navigate('/deployments')}
            >
              Voir le GitOps
            </Button>
            <Button
              variant="ghost"
              icon={<Boxes className="h-4 w-4" />}
              onClick={() => navigate('/components')}
            >
              Changer de composant
            </Button>
          </>
        }
      />

      <IdentityBanner
        component={activeComponent}
        onOpenResource={(kind) => setResourceKind(kind)}
      />

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section A · Kubernetes"
          title="Statut de déploiement PFSv2"
          description="Comparaison des environnements : versions, disponibilité des pods, consommation CPU/RAM et derniers événements cluster."
          right={
            <>
              <Badge
                tone={syncTone(activeComponent.gitops.syncStatus)}
                dot
                mono
              >
                ArgoCD · {syncLabel(activeComponent.gitops.syncStatus)}
              </Badge>
              <Badge tone="slate" mono>
                prod {prod.version}
              </Badge>
            </>
          }
        />
        <div className="p-5">
          {issues.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-rose-500/25 bg-rose-500/[0.055] px-3.5 py-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-700" />
              <p className="text-[11px] text-rose-800">
                {issues.length} environnement{issues.length > 1 ? 's' : ''} en
                alerte :{' '}
                {issues.map((environment) => environment.label).join(', ')} —{' '}
                <span className="text-rose-700/80">{issues[0].lastEvent}</span>
              </p>
              <Button
                size="sm"
                variant="danger"
                className="ml-auto"
                loading={issues[0].podState === 'Progressing'}
                onClick={() =>
                  restartRollout(activeProject.id, activeComponent.id, issues[0].key)
                }
              >
                Relancer le rollout
              </Button>
            </div>
          )}
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
            {environments.map((environment) => (
              <EnvironmentCard
                key={environment.key}
                component={activeComponent}
                environment={environment}
                onRestart={(envKey) =>
                  restartRollout(activeProject.id, activeComponent.id, envKey)
                }
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50/40 px-3 py-2 font-mono text-[9px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <Activity className="h-3 w-3 text-emerald-600" />
              pods observés {environments.reduce((sum, env) => sum + env.podsTotal, 0)} ·
              prêts {environments.reduce((sum, env) => sum + env.podsReady, 0)}
            </span>
            <span>cluster pfsv2-toulouse</span>
            <span>namespace ns-{activeComponent.name}-*</span>
            <span className="ml-auto text-slate-600">
              dernière synchro {activeComponent.gitops.lastSync}
            </span>
          </div>
        </div>
      </Card>

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section B · Gouvernance & Architecture"
          title="Non-conformités à corriger"
          description="Règles plateforme évaluées en continu. Chaque écart peut être corrigé via une Merge Request guidée."
          right={
            <>
              {openNc > 0 ? (
                <Badge tone="amber" dot>
                  {openNc} ouverte{openNc > 1 ? 's' : ''}
                </Badge>
              ) : (
                <Badge tone="emerald" dot>
                  100% conforme
                </Badge>
              )}
              <Badge tone="slate" mono>
                {activeComponent.nonConformities.length} règle
                {activeComponent.nonConformities.length > 1 ? 's' : ''}
              </Badge>
            </>
          }
        />
        <NonConformityList
          component={activeComponent}
          onGenerateMr={(ncId) =>
            generateNcMr(activeProject.id, activeComponent.id, ncId)
          }
        />
      </Card>

      <Card className="mb-5">
        <SectionHeader
          eyebrow="Section C · Sécurité applicative"
          title="Vulnérabilités (CVE identifiées)"
          description="Analyse des dépendances applicatives et de l’image de base, avec versions correctives recommandées."
          right={
            <>
              <Badge
                tone={criticalCves > 0 ? 'rose' : 'emerald'}
                dot
              >
                {criticalCves} critique{criticalCves > 1 ? 's' : ''}
              </Badge>
              <Badge tone="slate" mono>
                {activeComponent.cves.length} CVE
              </Badge>
            </>
          }
        />
        <CveTable
          component={activeComponent}
          onGenerateMr={(cveId) =>
            generateCveMr(activeProject.id, activeComponent.id, cveId)
          }
        />
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/30 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Contexte conservé dans la session · désélectionnez le composant dans la
          barre supérieure pour reverrouiller le cockpit.
        </p>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => navigate('/deployments')}
          icon={<ArrowRight className="h-3.5 w-3.5" />}
        >
          Inspecter les charts GitOps
        </Button>
      </div>

      <ResourcePreviewModal
        open={Boolean(resourceKind)}
        kind={resourceKind}
        component={activeComponent}
        onClose={() => setResourceKind(null)}
      />
    </div>
  )
}
