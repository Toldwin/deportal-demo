import type {
  ChartVersion,
  Component,
  EnvKey,
  EnvironmentStatus,
  Project,
  PromotionLine,
  RepoFile,
  ValuesRow,
} from '../types'
import { ENV_ORDER, formatCpu, formatMemory } from './format'

export const CHART_VERSIONS: Array<{
  value: ChartVersion
  label: string
  status: string
  recommended: boolean
}> = [
  {
    value: 'v3.2.0',
    label: 'v3.2.0',
    status: 'Recommandée',
    recommended: true,
  },
  {
    value: 'v3.1.0',
    label: 'v3.1.0',
    status: 'Maintenance',
    recommended: false,
  },
]

export const REPO_TREE: RepoFile[] = [
  { path: 'charts', name: 'charts', kind: 'dir', depth: 0 },
  { path: 'charts/unified-app', name: 'unified-app', kind: 'dir', depth: 1 },
  { path: 'charts/unified-app/Chart.yaml', name: 'Chart.yaml', kind: 'yaml', depth: 2 },
  {
    path: 'charts/unified-app/values-common.yaml',
    name: 'values-common.yaml',
    kind: 'yaml',
    depth: 2,
  },
  {
    path: 'charts/unified-app/values-dev.yaml',
    name: 'values-dev.yaml',
    kind: 'yaml',
    depth: 2,
  },
  {
    path: 'charts/unified-app/values-rec.yaml',
    name: 'values-rec.yaml',
    kind: 'yaml',
    depth: 2,
  },
  {
    path: 'charts/unified-app/values-pprd.yaml',
    name: 'values-pprd.yaml',
    kind: 'yaml',
    depth: 2,
  },
  {
    path: 'charts/unified-app/values-prod.yaml',
    name: 'values-prod.yaml',
    kind: 'yaml',
    depth: 2,
  },
  { path: 'charts/unified-app/templates', name: 'templates', kind: 'dir', depth: 2 },
  { path: 'argocd', name: 'argocd', kind: 'dir', depth: 0 },
  {
    path: 'argocd/applicationset.yaml',
    name: 'applicationset.yaml',
    kind: 'yaml',
    depth: 1,
  },
  { path: '.gitlab-ci.yml', name: '.gitlab-ci.yml', kind: 'ci', depth: 0 },
  { path: 'README.md', name: 'README.md', kind: 'md', depth: 0 },
]

export const DEFAULT_FILE = 'charts/unified-app/values-prod.yaml'

export function getEnvironment(
  component: Component,
  key: EnvKey,
): EnvironmentStatus {
  const found = component.environments.find((environment) => environment.key === key)
  if (found) return found
  return component.environments[0]
}

export function buildValuesRows(component: Component): ValuesRow[] {
  const values = (pick: (environment: EnvironmentStatus) => string) =>
    Object.fromEntries(
      ENV_ORDER.map((key) => [key, pick(getEnvironment(component, key))]),
    ) as Record<EnvKey, string>

  return [
    {
      key: 'replicas',
      label: 'replicas',
      common: '2',
      values: values((environment) => String(environment.podsTotal)),
      mono: true,
    },
    {
      key: 'image.tag',
      label: 'image.tag',
      common: 'défini par environnement',
      values: values((environment) => environment.version),
      mono: true,
    },
    {
      key: 'ingress.host',
      label: 'ingress.host',
      common: '—',
      values: values(
        (environment) => `${component.name}.${environment.key}.pfsv2.internal`,
      ),
      mono: true,
    },
    {
      key: 'resources.memory',
      label: 'resources.memory',
      common: '512Mi',
      values: values((environment) => formatMemory(environment.memory.limit)),
      mono: true,
    },
    {
      key: 'autoscaling.enabled',
      label: 'autoscaling.enabled',
      common: 'true',
      values: values((environment) =>
        environment.key === 'dev' ? 'false' : 'true',
      ),
      mono: true,
    },
  ]
}

function isEnvKey(value: string): value is EnvKey {
  return ENV_ORDER.includes(value as EnvKey)
}

function envFromFile(file: string): EnvKey | null {
  const match = file.match(/values-(dev|rec|pprd|prod)\.yaml$/)
  return match && isEnvKey(match[1]) ? match[1] : null
}

function chartMinorVersion(chartVersion: ChartVersion): string {
  return chartVersion.replace('v', '')
}

export function buildFileContent(
  project: Project,
  component: Component,
  file: string,
  chartVersion: ChartVersion,
): string {
  const chart = chartMinorVersion(chartVersion)
  const environmentKey = envFromFile(file)
  const environment = environmentKey
    ? getEnvironment(component, environmentKey)
    : null

  if (file.endsWith('Chart.yaml')) {
    return [
      'apiVersion: v2',
      'name: unified-app',
      `description: Unified deployment chart — ${project.name}`,
      'type: application',
      `version: ${chart}`,
      `appVersion: "${component.version}"`,
      'dependencies:',
      '  - name: common',
      `    version: ${chart}`,
      '    repository: https://charts.internal/platform',
      'annotations:',
      `  platform.pfsv2/project: ${project.name}`,
      `  platform.pfsv2/owner: ${project.gitlabGroup}`,
      `  platform.pfsv2/chart-version: ${chartVersion}`,
    ].join('\n')
  }

  if (file.endsWith('values-common.yaml')) {
    const lines = [
      '# Valeurs communes à tous les environnements',
      'global:',
      `  project: ${project.name}`,
      '  cluster: pfsv2-toulouse',
      '  imagePullSecrets:',
      '    - name: gitlab-registry',
      '',
      `${component.name}:`,
      '  image:',
      `    repository: registry.gitlab.internal/${project.gitlabGroup}/${component.name}`,
      '    pullPolicy: IfNotPresent',
      '  ingress:',
      '    enabled: true',
      '    className: nginx-pfsv2',
      '  resources:',
      '    requests:',
      '      cpu: 250m',
      '      memory: 512Mi',
      '    limits:',
      '      cpu: 1000m',
      '      memory: 1Gi',
      '  autoscaling:',
      '    enabled: true',
      '  probes:',
      component.type === 'spring'
        ? '    liveness: /actuator/health/liveness'
        : '    liveness: /healthz',
      '  securityContext:',
      '    runAsNonRoot: true',
    ]
    if (chartVersion === 'v3.2.0') {
      lines.push('    readOnlyRootFilesystem: true', '  topologySpreadConstraints:')
      lines.push('    - maxSkew: 1')
      lines.push('      topologyKey: topology.kubernetes.io/zone')
      lines.push('      whenUnsatisfiable: ScheduleAnyway')
    }
    return lines.join('\n')
  }

  if (environment && environmentKey) {
    const lines = [
      `# Chart unified-app ${chartVersion} — surcharges ${environment.label}`,
      'global:',
      `  environment: ${environmentKey}`,
      `${component.name}:`,
      `  replicaCount: ${environment.podsTotal}`,
      '  image:',
      `    tag: "${environment.version}"`,
      '  ingress:',
      `    host: ${component.name}.${environmentKey}.pfsv2.internal`,
      '  resources:',
      '    requests:',
      `      cpu: ${formatCpu(environment.cpu.request)}`,
      `      memory: ${formatMemory(environment.memory.request)}`,
      '    limits:',
      `      cpu: ${formatCpu(environment.cpu.limit)}`,
      `      memory: ${formatMemory(environment.memory.limit)}`,
      '  autoscaling:',
      `    enabled: ${environmentKey !== 'dev'}`,
      `    minReplicas: ${environmentKey === 'dev' ? 1 : Math.max(2, Math.floor(environment.podsTotal / 2))}`,
      `    maxReplicas: ${Math.max(3, environment.podsTotal * 2)}`,
    ]
    if (chartVersion === 'v3.2.0') {
      lines.push('  securityContext:')
      lines.push('    readOnlyRootFilesystem: true')
      lines.push('  topologySpreadConstraints:')
      lines.push('    - maxSkew: 1')
      lines.push('      topologyKey: topology.kubernetes.io/zone')
      lines.push('      whenUnsatisfiable: ScheduleAnyway')
    }
    return lines.join('\n')
  }

  if (file.endsWith('.gitlab-ci.yml')) {
    return [
      'stages: [lint, diff, deploy]',
      '',
      'helm:lint:',
      '  stage: lint',
      '  image: registry.gitlab.internal/platform/helm:3.16',
      '  script:',
      '    - helm dependency update charts/unified-app',
      '    - helm lint charts/unified-app',
      `    - helm template . -f values-common.yaml -f values-\${CI_ENVIRONMENT_NAME:-dev}.yaml`,
      '',
      'argocd:diff:',
      '  stage: diff',
      '  script:',
      '    - argocd app diff ${ARGOCD_APP} --refresh',
      '  allow_failure: true',
      '',
      'gitops:deploy:',
      '  stage: deploy',
      '  script:',
      '    - argocd app sync ${ARGOCD_APP} --prune --timeout 300',
      '  rules:',
      '    - if: $CI_COMMIT_BRANCH == "main"',
      '      variables:',
      `        ARGOCD_APP: ${project.gitops.argocdApp}`,
    ].join('\n')
  }

  if (file.endsWith('applicationset.yaml')) {
    return [
      'apiVersion: argoproj.io/v1alpha1',
      'kind: ApplicationSet',
      'metadata:',
      `  name: ${project.name}-unified`,
      '  namespace: argocd',
      'spec:',
      '  generators:',
      '    - matrix:',
      '        generators:',
      '          - git:',
      `              repoURL: ${project.gitops.repo}`,
      '              revision: main',
      '              directories:',
      '                - path: charts/unified-app',
      '          - list:',
      '              elements:',
      ...ENV_ORDER.map(
        (key) => `                - env: ${key}`,
      ),
      '  template:',
      '    metadata:',
      `      name: '${project.name}-{{env}}'`,
      '    spec:',
      '      project: platform',
      '      source:',
      '        repoURL: ' + project.gitops.repo,
      '        path: charts/unified-app',
      '        helm:',
      '          valueFiles:',
      '            - values-common.yaml',
      "            - 'values-{{env}}.yaml'",
      '      destination:',
      '        server: https://kubernetes.default.svc',
      "        namespace: 'ns-" + project.name + "-{{env}}'",
      '      syncPolicy:',
      '        automated:',
      '          prune: true',
      '          selfHeal: true',
    ].join('\n')
  }

  if (file.endsWith('README.md')) {
    return [
      `# ${project.displayName} — déploiement unifié`,
      '',
      'Ce dépôt contient le chart Helm unifié et les values par environnement.',
      '',
      '## Environnements',
      '',
      '| Environnement | Namespace | Values |',
      '|---|---|---|',
      ...ENV_ORDER.map(
        (key) =>
          `| ${key.toUpperCase()} | ns-${project.name}-${key} | charts/unified-app/values-${key}.yaml |`,
      ),
      '',
      '## Promotion',
      '',
      '1. Ouvrir une MR `gitops/promote-*` depuis le portail.',
      '2. Vérifier le diff ArgoCD généré par la CI.',
      '3. Faire approuver par le propriétaire du composant.',
      '4. Merger sur `main` : ArgoCD synchronise automatiquement.',
    ].join('\n')
  }

  return '# Fichier non disponible dans le prototype'
}

export function buildPromotionDiff(component: Component): PromotionLine[] {
  const rec = getEnvironment(component, 'rec')
  const prod = getEnvironment(component, 'prod')
  return [
    { type: 'meta', text: '# charts/unified-app/values-prod.yaml' },
    {
      type: 'meta',
      text: `# Promotion ${component.name} · REC ${rec.version} → PROD ${prod.version}`,
    },
    { type: 'hunk', text: '@@ -8,18 +8,18 @@' },
    { type: 'context', text: 'global:' },
    { type: 'context', text: '  environment: prod' },
    { type: 'context', text: `${component.name}:` },
    { type: 'context', text: '  replicaCount: ' + prod.podsTotal },
    { type: 'context', text: '  image:' },
    { type: 'remove', text: `    tag: "${prod.version}"` },
    { type: 'add', text: `    tag: "${rec.version}"` },
    { type: 'context', text: '    pullPolicy: IfNotPresent' },
    { type: 'context', text: '  ingress:' },
    {
      type: 'context',
      text: `    host: ${component.name}.prod.pfsv2.internal`,
    },
    { type: 'context', text: '  resources:' },
    { type: 'context', text: '    limits:' },
    {
      type: 'context',
      text: `      memory: ${formatMemory(prod.memory.limit)}`,
    },
    { type: 'context', text: '  autoscaling:' },
    { type: 'context', text: '    enabled: true' },
    { type: 'context', text: '  deployment:' },
    {
      type: 'remove',
      text: `    revision: "${component.gitops.revision}"`,
    },
    {
      type: 'add',
      text: `    revision: "main@promote-${rec.version.replace(/\./g, '-')}"`,
    },
    {
      type: 'add',
      text: `    promoted-from: "rec"`,
    },
  ]
}

export function promotionBranch(component: Component): string {
  const rec = getEnvironment(component, 'rec')
  return `gitops/promote-${component.name}-${rec.version}-to-prod`
}

export function promotionTitle(component: Component): string {
  const rec = getEnvironment(component, 'rec')
  return `chore(gitops): promote ${component.name} ${rec.version} to PROD`
}
