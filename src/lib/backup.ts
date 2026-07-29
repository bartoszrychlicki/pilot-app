import type { Theme } from '@/lib/theme'

export const BACKUP_SCHEMA_VERSION = 1

export interface AppStateBackup {
  schemaVersion: number
  counter: number
  theme: Theme
  sessionStats: {
    clicks: number
    resets: number
    elapsedMs: number
  }
}

export type ParseBackupResult =
  | { ok: true; data: AppStateBackup }
  | {
      ok: false
      error: 'invalid-json' | 'invalid-shape' | 'unsupported-schema-version'
    }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

export function serializeBackup(state: Omit<AppStateBackup, 'schemaVersion'>): string {
  return JSON.stringify(
    {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      ...state,
    },
    null,
    2,
  )
}

export function getBackupFilename(date: Date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `pilot-app-backup-${year}-${month}-${day}.json`
}

export function parseBackup(raw: string): ParseBackupResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'invalid-json' }
  }

  if (
    !isRecord(parsed) ||
    typeof parsed.schemaVersion !== 'number' ||
    parsed.schemaVersion !== BACKUP_SCHEMA_VERSION
  ) {
    return { ok: false, error: 'unsupported-schema-version' }
  }

  const sessionStats = parsed.sessionStats
  if (
    !isNonNegativeInteger(parsed.counter) ||
    (parsed.theme !== 'light' && parsed.theme !== 'dark') ||
    !isRecord(sessionStats) ||
    !isNonNegativeInteger(sessionStats.clicks) ||
    !isNonNegativeInteger(sessionStats.resets) ||
    typeof sessionStats.elapsedMs !== 'number' ||
    !Number.isFinite(sessionStats.elapsedMs) ||
    sessionStats.elapsedMs < 0
  ) {
    return { ok: false, error: 'invalid-shape' }
  }

  return {
    ok: true,
    data: {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      counter: parsed.counter,
      theme: parsed.theme,
      sessionStats: {
        clicks: sessionStats.clicks,
        resets: sessionStats.resets,
        elapsedMs: sessionStats.elapsedMs,
      },
    },
  }
}
