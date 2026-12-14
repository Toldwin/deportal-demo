# Data Model — DevPortal Platform Engineering

Toutes les entités vivent en mémoire dans le state React et sont initialisées
depuis `src/data/mockData.ts`.

## Enums

```ts
type ProjectCriticality = 'Critique' | 'Standard' | 'Expérimental'
type HostingZone = 'Zone Privée PFSv2' | 'Zone Exposée'
type SquadName = 'Squad Paiement' | 'Squad Socle' | 'Squad Data'
type ComponentType = 'angular' | 'spring'
type EnvKey = 'dev' | 'rec' | 'pprd' | 'prod'
type PodRuntimeState = 'Ready' | 'Progressing' | 'CrashLoopBackOff' | 'ImagePullBackOff'
type NcSeverity = 'Bloquant' | 'Majeur' | 'Mineur'
type CveSeverity = 'Critique' | 'Élevée' | 'Moyenne' | 'Faible'
type GitOpsState = 'Synced' | 'OutOfSync' | 'Progressing'
type NcActionState = 'open' | 'mr-created'
```

## Projet

```ts
interface Project {
  id: string
  name: string                 // kebab-case
  displayName: string
  description: string
  squad: SquadName
  lead: string
  criticality: ProjectCriticality
  hostingZone: HostingZone
  gitlabGroup: string
  repo: string                 // chemin complet du dépôt infra
  observedAt: string
  createdAt: string
  components: Component[]
  gitops: GitOpsConfig
}

interface GitOpsConfig {
  repo: string                 // git@gitlab.internal:platform/unified-deploy-<projet>.git
  branch: string               // main
  lastSyncMinutes: number
  argocdApp: string
  chartVersion: 'v3.2.0' | 'v3.1.0'
  cluster: 'pfsv2-toulouse'
}
```

Règles :
- `id` et `name` sont uniques ; `id === name` pour les projets mockés.
- La squad détermine le groupe GitLab (`squad-paiement`, `squad-socle`,
  `squad-data`).
- Un projet peut avoir zéro composant (nouveau projet).

## Composant

```ts
interface Component {
  id: string                   // <project>-<type>-<slug> ou uuid court
  projectId: string
  name: string                 // kebab-case, unique dans le projet
  type: ComponentType
  template: 'angular-spa' | 'spring-boot'
  stack: string                // ex. Angular 19 · Nginx rootless
  owner: string
  description: string
  version: string              // version déployée (souvent PROD)
  branch: string
  commit: string
  healthScore: number          // 0–100
  k8sStatus: 'Running' | 'Degraded' | 'Initializing'
  initStatus: 'ready' | 'initializing'
  lastBuild: number
  links: ComponentLinks
  environments: EnvironmentStatus[]
  nonConformities: NonConformity[]
  cves: Cve[]
  gitops: ComponentGitOps
}

interface ComponentLinks {
  git: string
  ci: string
  logs: string
  metrics: string
  docs: string
}

interface ComponentGitOps {
  syncStatus: GitOpsState
  desiredVersion: string
  liveVersion: string
  lastSync: string
  drift: string | null
  revision: string
}
```

### Environnement

```ts
interface EnvironmentStatus {
  key: EnvKey
  label: 'DEV' | 'REC' | 'PPRD' | 'PROD'
  version: string
  podsReady: number
  podsTotal: number
  podState: PodRuntimeState
  cpu: ResourceUsage            // millicores
  memory: ResourceUsage         // Mi
  lastEvent: string
  lastDeploy: string
}

interface ResourceUsage {
  usage: number
  request: number
  limit: number
}
```

Règles :
- `podsReady <= podsTotal`.
- `usage <= limit` en général ; un dépassement de ratio limit/request déclenche
  la non-conformité `K8S-LIMITS-01`.
- L'état `ImagePullBackOff` / `CrashLoopBackOff` rend le composant `Degraded`.
- Les environnements manquants sont générés avec `Progressing` pour un nouveau
  composant.
- L'URL d'accès (`https://{composant}.{env}.pfsv2.internal`, conforme au format
  `ingress.host` de deploy.ts), le namespace `ns-{composant}-{env}`, les probes
  liveness/readiness et le chemin du secret Vault sont dérivés à l'affichage
  (non stockés) par `src/lib/environments.ts`.

### Non-conformité

```ts
interface NonConformity {
  id: string
  rule: string                 // ex. K8S-LIMITS-01
  severity: NcSeverity
  title: string
  explanation: string
  environment?: EnvKey
  docUrl: string
  actionState: NcActionState
}
```

### CVE

```ts
interface Cve {
  id: string                   // CVE-2026-XXXXX
  severity: CveSeverity
  cvss: number
  package: string              // package@version ou org:artifact:version
  layer: 'Applicatif' | 'Image de base'
  currentVersion: string
  fixedVersion: string
  fixMrCreated: boolean
}
```

### Toast

```ts
interface ToastMessage {
  id: number
  kind: 'success' | 'info' | 'warning' | 'error'
  title: string
  description?: string
}
```

## Données initiales

### `paiement-core` — Squad Paiement, Critique, Zone Privée PFSv2

| Composant | Type | Version | Santé | CVE critiques | K8S |
|---|---|---|---|---|---|
| `ihm-portail-paiement` | Angular | v1.7.0 | 96 | 0 | Running |
| `api-encaissement` | Spring Boot | v2.4.1 | 72 | 1 | Running |
| `api-reconciliation` | Spring Boot | v1.2.4 | 100 | 0 | Degraded (REC) |

Environnements demandés :

- IHM : DEV v1.8.0 (2/2), REC v1.7.2 (2/2), PROD v1.7.0 (3/3).
- API encaissement : DEV v2.5.0-rc1 (2/2), REC v2.4.2 (2/2), PROD v2.4.1 (4/4).
- API réconciliation : DEV v1.3.0 (1/1), REC v1.2.4 (1/2 ImagePullBackOff),
  PROD v1.2.4 (2/2).

PPRD est ajouté pour chacun avec une version intermédiaire cohérente.

Non-conformités :
- IHM : `CSP-HEADER-02` Mineur (DEV).
- API encaissement : `K8S-LIMITS-01` Bloquant (PROD), `API-OPENAPI-04` Majeur.
- API réconciliation : aucune.

CVE :
- IHM : CVE-2026-21409 Élevée (`ngx-markdown@18.0.0`), CVE-2026-19882 Moyenne
  (`nginx:1.26-alpine`).
- API encaissement : CVE-2026-30911 Critique CVSS 9.1
  (`spring-security-web:6.3.1`), CVE-2026-28410 Élevée CVSS 7.5
  (`jackson-databind:2.17.1`).
- API réconciliation : 1 Faible (`snakeyaml:2.2`).

### `referentiel-clients` — Squad Socle, Standard, Zone Privée PFSv2

| Composant | Type | Version | Santé | K8S |
|---|---|---|---|---|
| `ihm-backoffice-clients` | Angular | v4.2.0 | 91 | Running |
| `api-clients-v2` | Spring Boot | v3.1.0 | 84 | Running |

Un CVE applicatif est présent sur chaque composant pour alimenter les compteurs.

## Dérivations GitOps

Pour un composant `c` et un environnement `e` :

- `image.tag = e.version`
- `replicaCount = e.podsTotal`
- `ingress.host = <nom>.<env>.pfsv2.internal`
- `resources.requests.memory = e.memory.request`
- `resources.limits.memory = e.memory.limit`
- `autoscaling.enabled = e.key !== 'dev'`
- `autoscaling.minReplicas = max(2, floor(podsTotal / 2))`
- `autoscaling.maxReplicas = podsTotal * 2`

La version de chart `v3.2.0` ajoute `securityContext.readOnlyRootFilesystem:
true` et `topologySpreadConstraints` par rapport à `v3.1.0`.

## Matrice de synchronisation initiale

| Composant | Statut | Dérive |
|---|---|---|
| `ihm-portail-paiement` | Synced | — |
| `api-encaissement` | OutOfSync | image PROD `v2.4.0` en cluster vs `v2.4.1` désirée |
| `api-reconciliation` | Progressing | rollout REC en cours (ImagePullBackOff) |
| composants referentiel | Synced / Progressing | démonstration |

## Transitions d'état

### Provisionnement de projet
`idle → step1 → step2 → step3 → step4 → project-created → active`

### Sélection de composant
`none → selected → (deselect) → none`
Changer de projet : `selected → none` si le composant n'appartient pas au projet.

### Rollout
`Ready/issue → Progressing → Ready` ou retour à l'issue avec toast d'avertissement.

### Synchronisation GitOps
`OutOfSync → Progressing → Synced` ; `Progressing → Synced`.

### Actions de gouvernance
`open → mr-created` (non réversible dans la session).

### CVE
`fixMrCreated=false → true` (idempotent).
