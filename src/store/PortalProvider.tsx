import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Component,
  CreateComponentInput,
  CreateProjectInput,
  EnvKey,
  GitOpsState,
  Project,
  ToastMessage,
} from '../types'
import {
  INITIAL_PROJECTS,
  createComponentFromInput,
  createProjectFromInput,
} from '../data/mockData'
import { ENV_LABELS, kebabCase, randomSha, timestampLabel } from '../lib/format'

interface ToastInput {
  kind: ToastMessage['kind']
  title: string
  description?: string
}

interface PortalContextValue {
  projects: Project[]
  activeProject: Project
  activeProjectId: string
  activeComponent: Component | null
  activeComponentId: string | null
  toasts: ToastMessage[]
  selectProject: (projectId: string) => void
  selectComponent: (projectId: string, componentId: string) => void
  clearActiveComponent: () => void
  createProject: (input: CreateProjectInput) => Project
  createComponent: (projectId: string, input: CreateComponentInput) => Component
  pushToast: (input: ToastInput) => void
  dismissToast: (id: number) => void
  restartRollout: (projectId: string, componentId: string, envKey: EnvKey) => void
  generateNcMr: (projectId: string, componentId: string, ncId: string) => void
  generateCveMr: (projectId: string, componentId: string, cveId: string) => void
  updateGitOpsStatus: (
    projectId: string,
    componentId: string,
    status: GitOpsState,
  ) => void
  resetDemo: () => void
}

const PortalContext = createContext<PortalContextValue | null>(null)

function updateComponent(
  projects: Project[],
  projectId: string,
  componentId: string,
  updater: (component: Component) => Component,
): Project[] {
  return projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          components: project.components.map((component) =>
            component.id === componentId ? updater(component) : component,
          ),
        }
      : project,
  )
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS)
  const [activeProjectId, setActiveProjectId] = useState('paiement-core')
  const [activeComponentId, setActiveComponentId] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastSeq = useRef(1)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const currentTimers = timers.current
    return () => {
      currentTimers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (input: ToastInput) => {
      const id = toastSeq.current
      toastSeq.current += 1
      setToasts((current) => [...current.slice(-3), { ...input, id }])
      const timer = window.setTimeout(() => dismissToast(id), 5200)
      timers.current.push(timer)
    },
    [dismissToast],
  )

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0]
  const activeComponent =
    activeProject.components.find(
      (component) => component.id === activeComponentId,
    ) ?? null

  const selectProject = useCallback(
    (projectId: string) => {
      const next = projects.find((project) => project.id === projectId)
      if (!next) return
      setActiveProjectId(projectId)
      setActiveComponentId(null)
      pushToast({
        kind: 'info',
        title: 'Projet actif mis à jour',
        description: `${next.displayName} · ${next.components.length} composant${next.components.length > 1 ? 's' : ''}`,
      })
    },
    [projects, pushToast],
  )

  const selectComponent = useCallback((projectId: string, componentId: string) => {
    setActiveProjectId(projectId)
    setActiveComponentId(componentId)
  }, [])

  const clearActiveComponent = useCallback(() => {
    setActiveComponentId(null)
    pushToast({
      kind: 'info',
      title: 'Composant désélectionné',
      description: 'Le Cockpit Composant est de nouveau verrouillé.',
    })
  }, [pushToast])

  const createProject = useCallback(
    (input: CreateProjectInput) => {
      const base = kebabCase(input.name) || 'nouveau-projet'
      let slug = base
      let suffix = 2
      while (projects.some((project) => project.id === slug)) {
        slug = `${base.slice(0, 43)}-${suffix}`
        suffix += 1
      }
      const project = createProjectFromInput(input, slug)
      setProjects((current) => [project, ...current])
      setActiveProjectId(project.id)
      setActiveComponentId(null)
      pushToast({
        kind: 'success',
        title: 'Provisionnement terminé',
        description: `${project.repo} · namespaces ns-${slug}-dev/rec/prod`,
      })
      return project
    },
    [projects, pushToast],
  )

  const createComponent = useCallback(
    (projectId: string, input: CreateComponentInput) => {
      const project = projects.find((item) => item.id === projectId)
      if (!project) {
        throw new Error(`Projet inconnu : ${projectId}`)
      }
      const base =
        kebabCase(input.name) ||
        (input.type === 'angular' ? 'ihm-app' : 'api-service')
      let slug = base
      let suffix = 2
      while (project.components.some((component) => component.name === slug)) {
        slug = `${base.slice(0, 43)}-${suffix}`
        suffix += 1
      }
      const component = createComponentFromInput(project, input, slug)
      setProjects((current) =>
        current.map((item) =>
          item.id === projectId
            ? { ...item, components: [component, ...item.components] }
            : item,
        ),
      )
      pushToast({
        kind: 'info',
        title: 'Composant créé',
        description: `${slug} · Initialisation CI/CD en cours`,
      })

      const timer = window.setTimeout(() => {
        setProjects((current) =>
          updateComponent(current, projectId, component.id, (currentComponent) => ({
            ...currentComponent,
            initStatus: 'ready',
            k8sStatus: 'Running',
            commit: randomSha(),
            environments: currentComponent.environments.map((environment, index) =>
              index === 0
                ? {
                    ...environment,
                    podsReady: 1,
                    podState: 'Ready',
                    lastEvent: 'Déploiement initial terminé — 1/1 pod prêt',
                    lastDeploy: 'à l’instant',
                  }
                : environment,
            ),
            gitops: {
              ...currentComponent.gitops,
              syncStatus: 'Progressing',
              liveVersion: 'v0.1.0',
              lastSync: 'à l’instant',
              drift: 'Première synchronisation ArgoCD en cours',
            },
          })),
        )
        pushToast({
          kind: 'success',
          title: 'Initialisation CI terminée',
          description: `${slug} est déployé en DEV · build #1 vert`,
        })
      }, 4800)
      timers.current.push(timer)
      return component
    },
    [projects, pushToast],
  )

  const restartRollout = useCallback(
    (projectId: string, componentId: string, envKey: EnvKey) => {
      const currentComponent = projects
        .find((project) => project.id === projectId)
        ?.components.find((component) => component.id === componentId)
      const currentEnvironment = currentComponent?.environments.find(
        (environment) => environment.key === envKey,
      )
      if (!currentEnvironment || currentEnvironment.podState === 'Progressing') return

      const previousState = currentEnvironment.podState
      const previousReady = currentEnvironment.podsReady
      const previousEvent = currentEnvironment.lastEvent

      setProjects((current) =>
        updateComponent(current, projectId, componentId, (component) => ({
          ...component,
          environments: component.environments.map((environment) =>
            environment.key === envKey
              ? {
                  ...environment,
                  podState: 'Progressing',
                  lastEvent: `Rollout redémarré par platform-demo · ${timestampLabel()}`,
                }
              : environment,
          ),
        })),
      )
      pushToast({
        kind: 'info',
        title: `Rollout ${ENV_LABELS[envKey]} redémarré`,
        description: 'Les pods sont recréés progressivement.',
      })

      const timer = window.setTimeout(() => {
        const broken =
          previousState === 'ImagePullBackOff' ||
          previousState === 'CrashLoopBackOff'
        setProjects((current) =>
          updateComponent(current, projectId, componentId, (component) => ({
            ...component,
            environments: component.environments.map((environment) =>
              environment.key === envKey
                ? {
                    ...environment,
                    podState: broken ? previousState : 'Ready',
                    podsReady: broken ? previousReady : environment.podsTotal,
                    lastEvent: broken
                      ? `Rollout terminé — ${previousState} persiste · ${previousEvent}`
                      : `Rollout terminé — ${environment.podsTotal}/${environment.podsTotal} pods prêts`,
                  }
                : environment,
            ),
          })),
        )
        pushToast(
          broken
            ? {
                kind: 'warning',
                title: `Rollout ${ENV_LABELS[envKey]} terminé avec alerte`,
                description: `${previousState} persiste : vérifier l’image ou la configuration.`,
              }
            : {
                kind: 'success',
                title: `Rollout ${ENV_LABELS[envKey]} terminé`,
                description: 'Tous les pods sont prêts et le trafic est nominal.',
              },
        )
      }, 2400)
      timers.current.push(timer)
    },
    [projects, pushToast],
  )

  const generateNcMr = useCallback(
    (projectId: string, componentId: string, ncId: string) => {
      const mrNumber = 450 + Math.floor(Math.random() * 40)
      setProjects((current) =>
        updateComponent(current, projectId, componentId, (component) => ({
          ...component,
          nonConformities: component.nonConformities.map((nc) =>
            nc.id === ncId ? { ...nc, actionState: 'mr-created' } : nc,
          ),
        })),
      )
      pushToast({
        kind: 'success',
        title: `Merge Request !${mrNumber} créée`,
        description: 'Branche fix/gouvernance · pipeline de validation lancé.',
      })
    },
    [pushToast],
  )

  const generateCveMr = useCallback(
    (projectId: string, componentId: string, cveId: string) => {
      const mrNumber = 460 + Math.floor(Math.random() * 40)
      setProjects((current) =>
        updateComponent(current, projectId, componentId, (component) => ({
          ...component,
          cves: component.cves.map((cve) =>
            cve.id === cveId ? { ...cve, fixMrCreated: true } : cve,
          ),
        })),
      )
      pushToast({
        kind: 'success',
        title: `MR de bump !${mrNumber} créée`,
        description: 'Renovate a ouvert la MR avec les tests de sécurité.',
      })
    },
    [pushToast],
  )

  const updateGitOpsStatus = useCallback(
    (projectId: string, componentId: string, status: GitOpsState) => {
      setProjects((current) =>
        updateComponent(current, projectId, componentId, (component) => ({
          ...component,
          gitops: {
            ...component.gitops,
            syncStatus: status,
            lastSync: status === 'Synced' ? 'à l’instant' : 'en cours',
            liveVersion:
              status === 'Synced'
                ? component.gitops.desiredVersion
                : component.gitops.liveVersion,
            drift: status === 'Synced' ? null : component.gitops.drift,
          },
        })),
      )
    },
    [],
  )

  const resetDemo = useCallback(() => {
    setProjects(INITIAL_PROJECTS)
    setActiveProjectId('paiement-core')
    setActiveComponentId(null)
    setToasts([])
    pushToast({
      kind: 'info',
      title: 'Démo réinitialisée',
      description: 'Les données mockées d’origine ont été restaurées.',
    })
  }, [pushToast])

  return (
    <PortalContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId,
        activeComponent,
        activeComponentId,
        toasts,
        selectProject,
        selectComponent,
        clearActiveComponent,
        createProject,
        createComponent,
        pushToast,
        dismissToast,
        restartRollout,
        generateNcMr,
        generateCveMr,
        updateGitOpsStatus,
        resetDemo,
      }}
    >
      {children}
    </PortalContext.Provider>
  )
}

export function usePortal(): PortalContextValue {
  const context = useContext(PortalContext)
  if (!context) {
    throw new Error('usePortal doit être utilisé dans un PortalProvider')
  }
  return context
}
