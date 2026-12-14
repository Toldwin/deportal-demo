import type { EnvKey, PodRuntimeState } from '../types'

/**
 * Valeurs d'environnement dérivées à l'affichage (non stockées dans le modèle) :
 * URLs conformes au format `ingress.host` généré par deploy.ts.
 */

export function environmentUrl(componentName: string, key: EnvKey): string {
  return `https://${componentName}.${key}.pfsv2.internal`
}

export function environmentNamespace(
  componentName: string,
  key: EnvKey,
): string {
  return `ns-${componentName}-${key}`
}

/** Chemin du secret Vault injecté dans le namespace (pattern ProjectForm). */
export function vaultSecretPath(
  projectName: string,
  componentName: string,
  key: EnvKey,
): string {
  return `vault/pfsv2/${projectName}/${componentName}/kv/${key}`
}

export interface EnvironmentProbes {
  liveness: 'ok' | 'ko'
  readiness: 'ok' | 'ko'
}

/** Probes liveness/readiness dérivées de l'état runtime du pod. */
export function environmentProbes(
  state: PodRuntimeState,
): EnvironmentProbes {
  if (state === 'CrashLoopBackOff') return { liveness: 'ko', readiness: 'ko' }
  if (state === 'ImagePullBackOff') return { liveness: 'ok', readiness: 'ko' }
  return { liveness: 'ok', readiness: 'ok' }
}