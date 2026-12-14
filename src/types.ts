export type ProjectCriticality = 'Critique' | 'Standard' | 'Expérimental'
export type HostingZone = 'Zone Privée PFSv2' | 'Zone Exposée'
export type SquadName = 'Squad Paiement' | 'Squad Socle' | 'Squad Data'
export type ComponentType = 'angular' | 'spring'
export type GoldenTemplateId = 'angular-spa' | 'spring-boot'
export type EnvKey = 'dev' | 'rec' | 'pprd' | 'prod'
export type PodRuntimeState = 'Ready' | 'Progressing' | 'CrashLoopBackOff' | 'ImagePullBackOff'
export type NcSeverity = 'Bloquant' | 'Majeur' | 'Mineur'
export type CveSeverity = 'Critique' | 'Élevée' | 'Moyenne' | 'Faible'
export type GitOpsState = 'Synced' | 'OutOfSync' | 'Progressing'
export type NcActionState = 'open' | 'mr-created'
export type ToastKind = 'success' | 'info' | 'warning' | 'error'
export type ChartVersion = 'v3.2.0' | 'v3.1.0'

export interface ResourceUsage {
  usage: number
  request: number
  limit: number
}

export interface EnvironmentStatus {
  key: EnvKey
  label: 'DEV' | 'REC' | 'PPRD' | 'PROD'
  version: string
  podsReady: number
  podsTotal: number
  podState: PodRuntimeState
  cpu: ResourceUsage
  memory: ResourceUsage
  lastEvent: string
  lastDeploy: string
}

export interface NonConformity {
  id: string
  rule: string
  severity: NcSeverity
  title: string
  explanation: string
  environment?: EnvKey
  docUrl: string
  actionState: NcActionState
}

export interface Cve {
  id: string
  severity: CveSeverity
  cvss: number
  package: string
  layer: 'Applicatif' | 'Image de base'
  currentVersion: string
  fixedVersion: string
  fixMrCreated: boolean
}

export interface ComponentLinks {
  git: string
  ci: string
  logs: string
  metrics: string
  docs: string
}

export interface ComponentGitOps {
  syncStatus: GitOpsState
  desiredVersion: string
  liveVersion: string
  lastSync: string
  drift: string | null
  revision: string
}

export interface Component {
  id: string
  projectId: string
  name: string
  type: ComponentType
  template: GoldenTemplateId
  stack: string
  owner: string
  description: string
  version: string
  branch: string
  commit: string
  healthScore: number
  k8sStatus: 'Running' | 'Degraded' | 'Initializing'
  initStatus: 'ready' | 'initializing'
  lastBuild: number
  capabilities: string[]
  links: ComponentLinks
  environments: EnvironmentStatus[]
  nonConformities: NonConformity[]
  cves: Cve[]
  gitops: ComponentGitOps
}

export interface GitOpsConfig {
  repo: string
  branch: string
  lastSyncMinutes: number
  argocdApp: string
  chartVersion: ChartVersion
  cluster: 'pfsv2-toulouse'
}

export interface Project {
  id: string
  name: string
  displayName: string
  description: string
  squad: SquadName
  lead: string
  criticality: ProjectCriticality
  hostingZone: HostingZone
  gitlabGroup: string
  repo: string
  observedAt: string
  createdAt: string
  components: Component[]
  gitops: GitOpsConfig
}

export interface GoldenTemplate {
  id: GoldenTemplateId
  type: ComponentType
  name: string
  subtitle: string
  description: string
  version: string
  highlights: string[]
  accent: 'cyan' | 'indigo'
}

export interface ComponentOption {
  key: keyof CreateComponentOptions
  label: string
  description: string
  badge: string
}

export interface CreateComponentOptions {
  apiGateway: boolean
  postgresql: boolean
  kafka: boolean
  cicd: boolean
}

export interface CreateProjectInput {
  name: string
  squad: SquadName
  lead: string
  criticality: ProjectCriticality
  hostingZone: HostingZone
}

export interface CreateComponentInput {
  name: string
  type: ComponentType
  owner: string
  options: CreateComponentOptions
}

export interface ToastMessage {
  id: number
  kind: ToastKind
  title: string
  description?: string
}

export interface ValuesRow {
  key: string
  label: string
  common: string
  values: Record<EnvKey, string>
  mono?: boolean
}

export interface RepoFile {
  path: string
  name: string
  kind: 'yaml' | 'md' | 'ci' | 'dir'
  depth: number
}

export interface PromotionLine {
  type: 'context' | 'add' | 'remove' | 'hunk' | 'meta'
  text: string
}

export type EventOrigin = 'humain' | 'automate'

export type ActivityKind =
  | 'rollout'
  | 'conformite'
  | 'securite'
  | 'gitops'
  | 'projet'
  | 'composant'

export interface ActivityEvent {
  id: string
  timestamp: number
  origin: EventOrigin
  kind: ActivityKind
  title: string
  detail?: string
  projectId?: string
  componentName?: string
}
