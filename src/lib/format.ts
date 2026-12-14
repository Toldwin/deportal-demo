import type { CveSeverity, EnvKey, NcSeverity, SquadName } from '../types'

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

export function kebabCase(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 48)
    .replace(/-+$/g, '')
}

export function titleFromKebab(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const SQUAD_SLUGS: Record<SquadName, string> = {
  'Squad Paiement': 'squad-paiement',
  'Squad Socle': 'squad-socle',
  'Squad Data': 'squad-data',
}

export const ENV_LABELS: Record<EnvKey, 'DEV' | 'REC' | 'PPRD' | 'PROD'> = {
  dev: 'DEV',
  rec: 'REC',
  pprd: 'PPRD',
  prod: 'PROD',
}

export const ENV_ORDER: EnvKey[] = ['dev', 'rec', 'pprd', 'prod']

export function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function formatCpu(millicores: number): string {
  return `${millicores}m`
}

export function formatMemory(mebibytes: number): string {
  if (mebibytes >= 1024) {
    const gib = mebibytes / 1024
    return `${Number.isInteger(gib) ? gib : gib.toFixed(1)} Gi`
  }
  return `${mebibytes} Mi`
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function healthTone(score: number): 'emerald' | 'amber' | 'rose' {
  if (score >= 90) return 'emerald'
  if (score >= 75) return 'amber'
  return 'rose'
}

export function severityRank(severity: NcSeverity): number {
  return severity === 'Bloquant' ? 0 : severity === 'Majeur' ? 1 : 2
}

export function cveSeverityRank(severity: CveSeverity): number {
  return severity === 'Critique' ? 0 : severity === 'Élevée' ? 1 : severity === 'Moyenne' ? 2 : 3
}

export function timestampLabel(): string {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date())
}

export function dateLabel(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function timeLabel(timestamp: number): string {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

export function relativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp
  if (diffMs < 60_000) return "à l'instant"
  const minutes = Math.floor(diffMs / 60_000)
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `il y a ${days} j`
  return dateLabel(new Date(timestamp).toISOString())
}

export function randomSha(): string {
  return Math.random().toString(16).slice(2, 9)
}
