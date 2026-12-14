import type {
  ActivityEvent,
  Component,
  ComponentOption,
  CreateComponentInput,
  CreateProjectInput,
  EnvironmentStatus,
  EnvKey,
  GoldenTemplate,
  Project,
} from '../types'
import { ENV_LABELS, ENV_ORDER, SQUAD_SLUGS, titleFromKebab } from '../lib/format'

function env(
  key: EnvKey,
  version: string,
  podsReady: number,
  podsTotal: number,
  podState: EnvironmentStatus['podState'],
  cpu: [number, number, number],
  memory: [number, number, number],
  lastEvent: string,
  lastDeploy: string,
): EnvironmentStatus {
  return {
    key,
    label: ENV_LABELS[key],
    version,
    podsReady,
    podsTotal,
    podState,
    cpu: { usage: cpu[0], request: cpu[1], limit: cpu[2] },
    memory: { usage: memory[0], request: memory[1], limit: memory[2] },
    lastEvent,
    lastDeploy,
  }
}

export const GOLDEN_TEMPLATES: GoldenTemplate[] = [
  {
    id: 'angular-spa',
    type: 'angular',
    name: 'IHM SPA Angular',
    subtitle: 'Front-end & Design System',
    description:
      'Application monopage prête pour le Design System interne, servie par Nginx rootless et sécurisée par OIDC.',
    version: 'Angular 19',
    highlights: [
      'Angular 19 + Signals',
      'Design System interne',
      'Nginx rootless (non-root UID)',
      'OIDC / SSO prêt à brancher',
      'CSP stricte et en-têtes de sécurité',
    ],
    accent: 'cyan',
  },
  {
    id: 'spring-boot',
    type: 'spring',
    name: 'Backend Spring Boot',
    subtitle: 'API & services métier',
    description:
      'Service Java 21 packagé avec Spring Boot 3.4, contrat OpenAPI et observabilité Prometheus activée.',
    version: 'Spring Boot 3.4',
    highlights: [
      'Java 21 + Spring Boot 3.4',
      'OpenAPI v3.1 généré',
      'Actuator + Prometheus',
      'Helm chart prêt à déployer',
      'Tests de contrat et qualité Sonar',
    ],
    accent: 'indigo',
  },
]

export const COMPONENT_OPTIONS: ComponentOption[] = [
  {
    key: 'apiGateway',
    label: 'Exposition API Gateway',
    description: 'Route exposée via la gateway PFSv2 avec rate-limit et mTLS.',
    badge: 'INGRESS',
  },
  {
    key: 'postgresql',
    label: 'Base de données PostgreSQL',
    description: 'Instance managée, backup PITR et secret Vault injecté.',
    badge: 'DATA',
  },
  {
    key: 'kafka',
    label: 'Bus événements Kafka',
    description: 'Topics et ACL provisionnés pour l’équipe.',
    badge: 'EVENT',
  },
  {
    key: 'cicd',
    label: 'Pipeline CI/CD complet',
    description: 'Build, tests, scan CVE et publication Helm.',
    badge: 'CI/CD',
  },
]

const paiementIhm: Component = {
  id: 'cmp-ihm-paiement',
  projectId: 'paiement-core',
  name: 'ihm-portail-paiement',
  type: 'angular',
  template: 'angular-spa',
  stack: 'Angular 19 · Nginx rootless',
  owner: 'Camille Roux',
  description:
    'Portail de paiement destiné aux assurés : parcours de prime, paiement CB et suivi des échéances.',
  version: 'v1.7.0',
  branch: 'main',
  commit: '8f3a12c',
  healthScore: 96,
  k8sStatus: 'Running',
  initStatus: 'ready',
  lastBuild: 412,
  capabilities: ['Design System', 'OIDC / SSO', 'Nginx rootless'],
  links: {
    git: 'gitlab.internal/squad-paiement/ihm-portail-paiement',
    ci: 'gitlab.internal/squad-paiement/ihm-portail-paiement/-/pipelines/412',
    logs: 'grafana.internal/explore/loki?app=ihm-portail-paiement',
    metrics: 'prometheus.internal/graph?app=ihm-portail-paiement',
    docs: 'techdocs.internal/squad-paiement/ihm-portail-paiement',
  },
  environments: [
    env('dev', 'v1.8.0', 2, 2, 'Ready', [160, 200, 500], [280, 384, 768], 'HPA : 2 réplicas stables', 'il y a 18 min'),
    env('rec', 'v1.7.2', 2, 2, 'Ready', [190, 250, 600], [340, 512, 1024], 'Déploiement v1.7.2 terminé', 'hier à 16:42'),
    env('pprd', 'v1.7.2', 2, 2, 'Ready', [170, 250, 600], [300, 512, 1024], 'Smoke tests OK — 12/12', 'il y a 3 jours'),
    env('prod', 'v1.7.0', 3, 3, 'Ready', [260, 400, 1000], [410, 768, 1536], '3/3 pods prêts — trafic nominal', 'il y a 6 jours'),
  ],
  nonConformities: [
    {
      id: 'nc-csp-02',
      rule: 'CSP-HEADER-02',
      severity: 'Mineur',
      title: 'Content-Security-Policy trop permissive en DEV',
      explanation:
        "L'en-tête CSP autorise `unsafe-eval` et `unsafe-inline` sur l'environnement DEV. Cette tolérance facilite le debug mais ne doit pas être propagée en REC/PROD.",
      environment: 'dev',
      docUrl: 'techdocs.internal/security/headers/csp-header-02',
      actionState: 'open',
    },
  ],
  cves: [
    {
      id: 'CVE-2026-21409',
      severity: 'Élevée',
      cvss: 7.4,
      package: 'ngx-markdown@18.0.0',
      layer: 'Applicatif',
      currentVersion: '18.0.0',
      fixedVersion: '18.1.2',
      fixMrCreated: false,
    },
    {
      id: 'CVE-2026-19882',
      severity: 'Moyenne',
      cvss: 5.3,
      package: 'nginx:1.26-alpine',
      layer: 'Image de base',
      currentVersion: '1.26-alpine',
      fixedVersion: '1.27.3-alpine',
      fixMrCreated: false,
    },
  ],
  gitops: {
    syncStatus: 'Synced',
    desiredVersion: 'v1.7.0',
    liveVersion: 'v1.7.0',
    lastSync: 'il y a 4 min',
    drift: null,
    revision: 'main@8f3a12c',
  },
}

const paiementApi: Component = {
  id: 'cmp-api-encaissement',
  projectId: 'paiement-core',
  name: 'api-encaissement',
  type: 'spring',
  template: 'spring-boot',
  stack: 'Spring Boot 3.4 · Java 21',
  owner: 'Nassim Belkacem',
  description:
    'API d’encaissement des primes et remboursements, exposée à la gateway paiement et consommateur Kafka.',
  version: 'v2.4.1',
  branch: 'main',
  commit: 'c41f9a2',
  healthScore: 72,
  k8sStatus: 'Running',
  initStatus: 'ready',
  lastBuild: 412,
  capabilities: ['API Gateway', 'PostgreSQL', 'Kafka', 'OpenAPI v3.1', 'Actuator / Prometheus'],
  links: {
    git: 'gitlab.internal/squad-paiement/api-encaissement',
    ci: 'gitlab.internal/squad-paiement/api-encaissement/-/pipelines/412',
    logs: 'grafana.internal/explore/loki?app=api-encaissement',
    metrics: 'prometheus.internal/graph?app=api-encaissement',
    docs: 'techdocs.internal/squad-paiement/api-encaissement/openapi',
  },
  environments: [
    env('dev', 'v2.5.0-rc1', 2, 2, 'Ready', [420, 300, 1200], [760, 768, 1536], 'Readiness OK — build #1187', 'il y a 32 min'),
    env('rec', 'v2.4.2', 2, 2, 'Ready', [510, 500, 1500], [980, 1024, 2048], 'Tests de charge REC : p95 184 ms', 'il y a 2 jours'),
    env('pprd', 'v2.4.2', 2, 2, 'Ready', [480, 500, 1500], [940, 1024, 2048], 'Validation métier OK — 48/48', 'il y a 5 jours'),
    env('prod', 'v2.4.1', 4, 4, 'Ready', [1480, 1200, 3000], [1980, 1536, 4096], 'Liveness probe failed (1) — recovered', 'il y a 9 jours'),
  ],
  nonConformities: [
    {
      id: 'nc-k8s-limits',
      rule: 'K8S-LIMITS-01',
      severity: 'Bloquant',
      title: 'Ratio Memory Limit/Request > 2 sur PROD',
      explanation:
        'En PROD, la mémoire est requestée à 1536 Mi pour une limite à 4096 Mi (ratio 2,67). Ce dimensionnement expose à des OOMKill et fausse le calcul FinOps des capacités réservées.',
      environment: 'prod',
      docUrl: 'techdocs.internal/platform/kubernetes/resources/limits-ratio',
      actionState: 'open',
    },
    {
      id: 'nc-openapi-04',
      rule: 'API-OPENAPI-04',
      severity: 'Majeur',
      title: 'Code 429 absent du contrat OpenAPI',
      explanation:
        "L'endpoint `/v1/refunds` est protégé par un rate-limit à l'exécution, mais aucune réponse `429 Too Many Requests` n'est documentée dans le contrat OpenAPI v3.1.",
      environment: 'prod',
      docUrl: 'techdocs.internal/platform/api/openapi-04',
      actionState: 'open',
    },
  ],
  cves: [
    {
      id: 'CVE-2026-30911',
      severity: 'Critique',
      cvss: 9.1,
      package: 'org.springframework.security:spring-security-web:6.3.1',
      layer: 'Applicatif',
      currentVersion: '6.3.1',
      fixedVersion: '6.3.5',
      fixMrCreated: false,
    },
    {
      id: 'CVE-2026-28410',
      severity: 'Élevée',
      cvss: 7.5,
      package: 'com.fasterxml.jackson.core:jackson-databind:2.17.1',
      layer: 'Applicatif',
      currentVersion: '2.17.1',
      fixedVersion: '2.17.3',
      fixMrCreated: false,
    },
  ],
  gitops: {
    syncStatus: 'OutOfSync',
    desiredVersion: 'v2.4.1',
    liveVersion: 'v2.4.0',
    lastSync: 'il y a 4 min',
    drift: 'Image PROD v2.4.0 en cluster · désiré v2.4.1 · replicas 3 vs 4',
    revision: 'main@c41f9a2',
  },
}

const paiementReconciliation: Component = {
  id: 'cmp-api-reconciliation',
  projectId: 'paiement-core',
  name: 'api-reconciliation',
  type: 'spring',
  template: 'spring-boot',
  stack: 'Spring Boot 3.4 · Java 21',
  owner: 'Inès Fontaine',
  description:
    'Service de réconciliation comptable des flux d’encaissement, exécuté en batch et exposé à l’outillage finance.',
  version: 'v1.2.4',
  branch: 'main',
  commit: 'a91d3be',
  healthScore: 89,
  k8sStatus: 'Degraded',
  initStatus: 'ready',
  lastBuild: 156,
  capabilities: ['PostgreSQL', 'Kafka', 'Actuator / Prometheus'],
  links: {
    git: 'gitlab.internal/squad-paiement/api-reconciliation',
    ci: 'gitlab.internal/squad-paiement/api-reconciliation/-/pipelines/156',
    logs: 'grafana.internal/explore/loki?app=api-reconciliation',
    metrics: 'prometheus.internal/graph?app=api-reconciliation',
    docs: 'techdocs.internal/squad-paiement/api-reconciliation',
  },
  environments: [
    env('dev', 'v1.3.0', 1, 1, 'Ready', [90, 150, 500], [220, 384, 768], 'Réconciliation terminée — 0 écart', 'il y a 2 h'),
    env('rec', 'v1.2.4', 1, 2, 'ImagePullBackOff', [40, 200, 600], [120, 512, 1024], 'ImagePullBackOff : tag v1.2.4 introuvable dans le registry', 'il y a 26 min'),
    env('pprd', 'v1.2.4', 2, 2, 'Ready', [150, 250, 750], [420, 512, 1024], 'Batch nocturne OK — 14 208 écritures', 'il y a 4 jours'),
    env('prod', 'v1.2.4', 2, 2, 'Ready', [180, 300, 1000], [510, 768, 1536], 'Batch de 02:00 terminé avec succès', 'il y a 12 jours'),
  ],
  nonConformities: [],
  cves: [
    {
      id: 'CVE-2026-11233',
      severity: 'Faible',
      cvss: 3.7,
      package: 'org.yaml:snakeyaml:2.2',
      layer: 'Applicatif',
      currentVersion: '2.2',
      fixedVersion: '2.3',
      fixMrCreated: false,
    },
  ],
  gitops: {
    syncStatus: 'Progressing',
    desiredVersion: 'v1.2.4',
    liveVersion: 'v1.2.4',
    lastSync: 'en cours',
    drift: 'Rollout REC bloqué — ImagePullBackOff sur 1 pod',
    revision: 'main@a91d3be',
  },
}

const referentielIhm: Component = {
  id: 'cmp-ihm-backoffice-clients',
  projectId: 'referentiel-clients',
  name: 'ihm-backoffice-clients',
  type: 'angular',
  template: 'angular-spa',
  stack: 'Angular 19 · Nginx rootless',
  owner: 'Sarah Le Goff',
  description:
    'Back-office de consultation et de mise à jour du référentiel clients pour les équipes support et conformité.',
  version: 'v4.2.0',
  branch: 'main',
  commit: 'd19e7aa',
  healthScore: 94,
  k8sStatus: 'Running',
  initStatus: 'ready',
  lastBuild: 388,
  capabilities: ['Design System', 'OIDC / SSO', 'Nginx rootless'],
  links: {
    git: 'gitlab.internal/squad-socle/ihm-backoffice-clients',
    ci: 'gitlab.internal/squad-socle/ihm-backoffice-clients/-/pipelines/388',
    logs: 'grafana.internal/explore/loki?app=ihm-backoffice-clients',
    metrics: 'prometheus.internal/graph?app=ihm-backoffice-clients',
    docs: 'techdocs.internal/squad-socle/ihm-backoffice-clients',
  },
  environments: [
    env('dev', 'v4.3.0', 3, 3, 'Ready', [210, 300, 750], [360, 512, 1024], '3/3 pods prêts après merge', 'il y a 1 h'),
    env('rec', 'v4.2.1', 2, 2, 'Ready', [180, 250, 600], [320, 512, 1024], 'Recette fonctionnelle OK — 32/32', 'il y a 2 jours'),
    env('pprd', 'v4.2.0', 2, 2, 'Ready', [170, 250, 600], [300, 512, 1024], 'Pré-production stabilisée', 'il y a 8 jours'),
    env('prod', 'v4.2.0', 3, 3, 'Ready', [250, 400, 1000], [440, 768, 1536], 'Trafic nominal — aucune alerte', 'il y a 15 jours'),
  ],
  nonConformities: [
    {
      id: 'nc-a11y-03',
      rule: 'A11Y-CONTRAST-03',
      severity: 'Mineur',
      title: 'Contraste insuffisant sur les libellés secondaires',
      explanation:
        'Les libellés secondaires du tableau clients utilisent `slate-400` sur fond `slate-800` (ratio 3.1:1), sous le seuil WCAG AA de 4.5:1.',
      environment: 'dev',
      docUrl: 'techdocs.internal/platform/frontend/accessibilite/contraste',
      actionState: 'open',
    },
  ],
  cves: [
    {
      id: 'CVE-2026-25110',
      severity: 'Élevée',
      cvss: 7.2,
      package: 'axios@1.7.2',
      layer: 'Applicatif',
      currentVersion: '1.7.2',
      fixedVersion: '1.8.0',
      fixMrCreated: false,
    },
  ],
  gitops: {
    syncStatus: 'Synced',
    desiredVersion: 'v4.2.0',
    liveVersion: 'v4.2.0',
    lastSync: 'il y a 12 min',
    drift: null,
    revision: 'main@d19e7aa',
  },
}

const referentielApi: Component = {
  id: 'cmp-api-clients-v2',
  projectId: 'referentiel-clients',
  name: 'api-clients-v2',
  type: 'spring',
  template: 'spring-boot',
  stack: 'Spring Boot 3.4 · Java 21',
  owner: 'Thomas Mercier',
  description:
    'API de référence des clients et de leurs contrats, source de vérité pour les parcours assurance.',
  version: 'v3.1.0',
  branch: 'main',
  commit: 'b77c401',
  healthScore: 84,
  k8sStatus: 'Running',
  initStatus: 'ready',
  lastBuild: 244,
  capabilities: ['API Gateway', 'PostgreSQL', 'OpenAPI v3.1', 'Actuator / Prometheus'],
  links: {
    git: 'gitlab.internal/squad-socle/api-clients-v2',
    ci: 'gitlab.internal/squad-socle/api-clients-v2/-/pipelines/244',
    logs: 'grafana.internal/explore/loki?app=api-clients-v2',
    metrics: 'prometheus.internal/graph?app=api-clients-v2',
    docs: 'techdocs.internal/squad-socle/api-clients-v2/openapi',
  },
  environments: [
    env('dev', 'v3.3.0-rc1', 2, 2, 'Ready', [330, 300, 900], [640, 768, 1536], 'Contract tests OK — 74/74', 'il y a 46 min'),
    env('rec', 'v3.2.1', 2, 2, 'Ready', [390, 400, 1200], [810, 1024, 2048], 'Recette OK — 61/61', 'il y a 3 jours'),
    env('pprd', 'v3.1.0', 2, 2, 'Ready', [370, 400, 1200], [790, 1024, 2048], 'Pré-production stable', 'il y a 7 jours'),
    env('prod', 'v3.1.0', 3, 3, 'Ready', [560, 800, 2000], [1120, 1536, 3072], 'Aucune alerte sur 24 h', 'il y a 20 jours'),
  ],
  nonConformities: [
    {
      id: 'nc-rate-limit-02',
      rule: 'API-RATE-LIMIT-02',
      severity: 'Majeur',
      title: 'Politique de rate-limit absente sur `/v2/clients`',
      explanation:
        'La route de recherche multicritère n’est pas couverte par la politique de quota de la gateway. Un client peut saturer le service sans 429.',
      environment: 'prod',
      docUrl: 'techdocs.internal/platform/api/rate-limit-02',
      actionState: 'open',
    },
  ],
  cves: [
    {
      id: 'CVE-2026-27755',
      severity: 'Élevée',
      cvss: 8.1,
      package: 'org.springframework:spring-core:6.2.0',
      layer: 'Applicatif',
      currentVersion: '6.2.0',
      fixedVersion: '6.2.3',
      fixMrCreated: false,
    },
  ],
  gitops: {
    syncStatus: 'OutOfSync',
    desiredVersion: 'v3.1.0',
    liveVersion: 'v3.0.4',
    lastSync: 'il y a 1 h',
    drift: 'Image PROD v3.0.4 en cluster · désiré v3.1.0',
    revision: 'main@b77c401',
  },
}

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'paiement-core',
    name: 'paiement-core',
    displayName: 'Paiement Core',
    description:
      'Socle de paiement des primes d’assurance : encaissement, réconciliation comptable et parcours assuré.',
    squad: 'Squad Paiement',
    lead: 'Nassim Belkacem',
    criticality: 'Critique',
    hostingZone: 'Zone Privée PFSv2',
    gitlabGroup: 'squad-paiement',
    repo: 'gitlab.internal/squad-paiement/paiement-core-infra',
    observedAt: '2026-12-14T09:42:00+01:00',
    createdAt: '2025-03-12T09:00:00+01:00',
    components: [paiementIhm, paiementApi, paiementReconciliation],
    gitops: {
      repo: 'git@gitlab.internal:platform/unified-deploy-paiement.git',
      branch: 'main',
      lastSyncMinutes: 4,
      argocdApp: 'argocd.internal/applications/paiement-core-unified',
      chartVersion: 'v3.2.0',
      cluster: 'pfsv2-toulouse',
    },
  },
  {
    id: 'referentiel-clients',
    name: 'referentiel-clients',
    displayName: 'Référentiel Clients',
    description:
      'Référentiel central des clients et contrats, consommé par les parcours assurance et le support.',
    squad: 'Squad Socle',
    lead: 'Sarah Le Goff',
    criticality: 'Standard',
    hostingZone: 'Zone Privée PFSv2',
    gitlabGroup: 'squad-socle',
    repo: 'gitlab.internal/squad-socle/referentiel-clients-infra',
    observedAt: '2026-12-14T09:40:00+01:00',
    createdAt: '2025-06-04T09:00:00+01:00',
    components: [referentielIhm, referentielApi],
    gitops: {
      repo: 'git@gitlab.internal:platform/unified-deploy-referentiel.git',
      branch: 'main',
      lastSyncMinutes: 12,
      argocdApp: 'argocd.internal/applications/referentiel-clients-unified',
      chartVersion: 'v3.2.0',
      cluster: 'pfsv2-toulouse',
    },
  },
]

function buildInitialEnvironment(key: EnvKey): EnvironmentStatus {
  return env(
    key,
    'v0.1.0',
    0,
    1,
    'Progressing',
    [0, 100, 500],
    [0, 128, 512],
    'Pipeline CI/CD en cours — build #1',
    'en attente',
  )
}

export function createProjectFromInput(input: CreateProjectInput, slug: string): Project {
  const group = SQUAD_SLUGS[input.squad]
  const now = new Date().toISOString()
  return {
    id: slug,
    name: slug,
    displayName: titleFromKebab(slug),
    description: `Projet ${titleFromKebab(slug)} provisionné via le Golden Path Platform Engineering.`,
    squad: input.squad,
    lead: input.lead,
    criticality: input.criticality,
    hostingZone: input.hostingZone,
    gitlabGroup: group,
    repo: `gitlab.internal/${group}/${slug}-infra`,
    observedAt: now,
    createdAt: now,
    components: [],
    gitops: {
      repo: `git@gitlab.internal:platform/unified-deploy-${slug}.git`,
      branch: 'main',
      lastSyncMinutes: 0,
      argocdApp: `argocd.internal/applications/${slug}-unified`,
      chartVersion: 'v3.2.0',
      cluster: 'pfsv2-toulouse',
    },
  }
}

export function createComponentFromInput(
  project: Project,
  input: CreateComponentInput,
  uniqueName: string,
): Component {
  const isAngular = input.type === 'angular'
  const capabilities: string[] = []
  if (input.options.apiGateway) capabilities.push('API Gateway')
  if (input.options.postgresql) capabilities.push('PostgreSQL')
  if (input.options.kafka) capabilities.push('Kafka')
  if (input.options.cicd) capabilities.push('Pipeline CI/CD complet')

  return {
    id: `${project.id}-${input.type}-${uniqueName}-${Date.now().toString(36)}`,
    projectId: project.id,
    name: uniqueName,
    type: input.type,
    template: input.type === 'angular' ? 'angular-spa' : 'spring-boot',
    stack: isAngular ? 'Angular 19 · Nginx rootless' : 'Spring Boot 3.4 · Java 21',
    owner: input.owner,
    description: isAngular
      ? 'Nouvelle interface SPA issue du Golden Template Angular, prête pour le Design System interne.'
      : 'Nouveau service backend issu du Golden Template Spring Boot, avec contrat OpenAPI et observabilité.',
    version: 'v0.1.0',
    branch: 'main',
    commit: '—',
    healthScore: 100,
    k8sStatus: 'Initializing',
    initStatus: 'initializing',
    lastBuild: 1,
    capabilities,
    links: {
      git: `gitlab.internal/${project.gitlabGroup}/${uniqueName}`,
      ci: `gitlab.internal/${project.gitlabGroup}/${uniqueName}/-/pipelines/1`,
      logs: `grafana.internal/explore/loki?app=${uniqueName}`,
      metrics: `prometheus.internal/graph?app=${uniqueName}`,
      docs: `techdocs.internal/${project.gitlabGroup}/${uniqueName}`,
    },
    environments: ENV_ORDER.map((key) => buildInitialEnvironment(key)),
    nonConformities: [],
    cves: [],
    gitops: {
      syncStatus: 'Progressing',
      desiredVersion: 'v0.1.0',
      liveVersion: '—',
      lastSync: 'en attente',
      drift: 'Initialisation de l’environnement en cours',
      revision: 'main@initial',
    },
  }
}

const MINUTE_MS = 60_000
const HOUR_MS = 3_600_000
const DAY_MS = 86_400_000

export function createInitialActivityEvents(): ActivityEvent[] {
  const now = Date.now()
  return [
    // Changements humains — actions réalisées depuis l'IHM du portail
    {
      id: 'evt-seed-h1',
      timestamp: now - 26 * MINUTE_MS,
      origin: 'humain',
      kind: 'rollout',
      title: 'Rollout REC redémarré',
      detail:
        'api-reconciliation · pods recréés progressivement (restartRollout)',
      projectId: 'paiement-core',
      componentName: 'api-reconciliation',
    },
    {
      id: 'evt-seed-h2',
      timestamp: now - 12 * MINUTE_MS,
      origin: 'humain',
      kind: 'gitops',
      title: 'Synchronisation ArgoCD déclenchée',
      detail:
        'ihm-backoffice-clients · app unified referentiel-clients-unified',
      projectId: 'referentiel-clients',
      componentName: 'ihm-backoffice-clients',
    },
    {
      id: 'evt-seed-h3',
      timestamp: now - 9 * HOUR_MS,
      origin: 'humain',
      kind: 'conformite',
      title: 'Merge Request !462 ouverte',
      detail:
        'Branche fix/gouvernance · NC K8S-LIMITS-01 sur api-encaissement',
      projectId: 'paiement-core',
      componentName: 'api-encaissement',
    },
    {
      id: 'evt-seed-h4',
      timestamp: now - 7 * HOUR_MS,
      origin: 'humain',
      kind: 'securite',
      title: 'MR de bump !470 ouverte',
      detail:
        'CVE-2026-30911 · spring-security-web 6.3.1 → 6.3.5',
      projectId: 'paiement-core',
      componentName: 'api-encaissement',
    },
    {
      id: 'evt-seed-h5',
      timestamp: now - 3 * DAY_MS,
      origin: 'humain',
      kind: 'projet',
      title: 'Provisionnement du projet referentiel-clients',
      detail:
        'gitlab.internal/squad-socle/referentiel-clients-infra · namespaces ns-referentiel-clients-dev/rec/prod',
      projectId: 'referentiel-clients',
    },
    {
      id: 'evt-seed-h6',
      timestamp: now - 5 * DAY_MS,
      origin: 'humain',
      kind: 'composant',
      title: 'Composant api-reconciliation provisionné',
      detail:
        "Golden Template Spring Boot · initialisation CI/CD lancée",
      projectId: 'paiement-core',
      componentName: 'api-reconciliation',
    },

    // Changements automatiques — cluster, ArgoCD, HPA, pipelines, scans
    {
      id: 'evt-seed-a1',
      timestamp: now - 4 * MINUTE_MS,
      origin: 'automate',
      kind: 'gitops',
      title: 'Synchronisation automatique terminée',
      detail:
        'ihm-portail-paiement · révision main@8f3a12c · cluster pfsv2-toulouse',
      projectId: 'paiement-core',
      componentName: 'ihm-portail-paiement',
    },
    {
      id: 'evt-seed-a2',
      timestamp: now - 18 * MINUTE_MS,
      origin: 'automate',
      kind: 'rollout',
      title: "Mise à l'échelle HPA — DEV",
      detail:
        'ihm-portail-paiement · 2 réplicas stables (cpu 160m / request 200m)',
      projectId: 'paiement-core',
      componentName: 'ihm-portail-paiement',
    },
    {
      id: 'evt-seed-a3',
      timestamp: now - 25 * MINUTE_MS,
      origin: 'automate',
      kind: 'rollout',
      title: 'ImagePullBackOff détecté en REC',
      detail:
        'api-reconciliation · tag v1.2.4 introuvable dans le registry',
      projectId: 'paiement-core',
      componentName: 'api-reconciliation',
    },
    {
      id: 'evt-seed-a4',
      timestamp: now - 32 * MINUTE_MS,
      origin: 'automate',
      kind: 'composant',
      title: 'Build #1187 publié et déployé en DEV',
      detail: 'api-encaissement · Readiness OK — v2.5.0-rc1',
      projectId: 'paiement-core',
      componentName: 'api-encaissement',
    },
    {
      id: 'evt-seed-a5',
      timestamp: now - 2 * HOUR_MS,
      origin: 'automate',
      kind: 'securite',
      title: 'Scan de dépendances : CVE détectée',
      detail:
        'CVE-2026-30911 · spring-security-web 6.3.1 (CVSS 9.1)',
      projectId: 'paiement-core',
      componentName: 'api-encaissement',
    },
    {
      id: 'evt-seed-a6',
      timestamp: now - HOUR_MS,
      origin: 'automate',
      kind: 'gitops',
      title: 'Dérive GitOps relevée sur PROD',
      detail: 'api-clients-v2 · désiré v3.1.0 vs live v3.0.4',
      projectId: 'referentiel-clients',
      componentName: 'api-clients-v2',
    },
    {
      id: 'evt-seed-a7',
      timestamp: now - 20 * HOUR_MS,
      origin: 'automate',
      kind: 'conformite',
      title: 'Règle K8S-LIMITS-01 relevée en PROD',
      detail:
        'api-encaissement · ratio Memory Limit/Request 2,67 > 2',
      projectId: 'paiement-core',
      componentName: 'api-encaissement',
    },
    {
      id: 'evt-seed-a8',
      timestamp: now - 5 * DAY_MS + HOUR_MS,
      origin: 'automate',
      kind: 'composant',
      title: 'Initialisation CI terminée',
      detail: 'api-reconciliation · build #156 vert — déployé en DEV',
      projectId: 'paiement-core',
      componentName: 'api-reconciliation',
    },
  ]
}
