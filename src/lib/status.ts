import type {
  Component,
  CveSeverity,
  EnvironmentStatus,
  GitOpsState,
  NcSeverity,
} from '../types'

export type Tone =
  | 'cyan'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'violet'

export function environmentTone(environment: EnvironmentStatus): Tone {
  if (
    environment.podState === 'CrashLoopBackOff' ||
    environment.podState === 'ImagePullBackOff'
  ) {
    return 'rose'
  }
  if (environment.podState === 'Progressing') return 'amber'
  if (environment.podsReady < environment.podsTotal) return 'amber'
  return 'emerald'
}

export function environmentLabel(environment: EnvironmentStatus): string {
  if (
    environment.podState === 'CrashLoopBackOff' ||
    environment.podState === 'ImagePullBackOff'
  ) {
    return `${environment.podsReady}/${environment.podsTotal} ${environment.podState}`
  }
  if (environment.podState === 'Progressing') {
    return `${environment.podsReady}/${environment.podsTotal} Progressing`
  }
  return `${environment.podsReady}/${environment.podsTotal} Ready`
}

export function environmentDotClass(environment: EnvironmentStatus): string {
  const tone = environmentTone(environment)
  return tone === 'rose'
    ? 'bg-rose-500'
    : tone === 'amber'
      ? 'bg-amber-500'
      : 'bg-emerald-500'
}

export function syncTone(status: GitOpsState): Tone {
  return status === 'Synced' ? 'emerald' : status === 'OutOfSync' ? 'rose' : 'amber'
}

export function syncLabel(status: GitOpsState): string {
  return status === 'OutOfSync' ? 'OutOfSync · dérive' : status
}

export function k8sTone(status: Component['k8sStatus']): Tone {
  return status === 'Running'
    ? 'emerald'
    : status === 'Degraded'
      ? 'rose'
      : 'amber'
}

export function ncTone(severity: NcSeverity): Tone {
  return severity === 'Bloquant' ? 'rose' : severity === 'Majeur' ? 'amber' : 'slate'
}

export function cveTone(severity: CveSeverity): Tone {
  return severity === 'Critique'
    ? 'rose'
    : severity === 'Élevée'
      ? 'amber'
      : severity === 'Moyenne'
        ? 'cyan'
        : 'slate'
}

export function countCves(component: Component, severity?: CveSeverity): number {
  return component.cves.filter((cve) => !severity || cve.severity === severity).length
}

export function environmentRatio(environment: EnvironmentStatus): number {
  return environment.memory.limit / Math.max(1, environment.memory.request)
}
