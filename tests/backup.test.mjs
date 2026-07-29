import assert from 'node:assert/strict'
import test from 'node:test'

import {
  BACKUP_SCHEMA_VERSION,
  getBackupFilename,
  parseBackup,
  serializeBackup,
} from '../src/lib/backup.ts'

const VALID_STATE = {
  counter: 12,
  theme: 'dark',
  sessionStats: {
    clicks: 8,
    resets: 3,
    elapsedMs: 65_432.5,
  },
}

test('serializes the complete state with the current schema version', () => {
  const serialized = serializeBackup(VALID_STATE)

  assert.deepEqual(JSON.parse(serialized), {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    ...VALID_STATE,
  })
  assert.match(serialized, /\n  "schemaVersion": 1,/)
})

test('builds a dated backup filename from the supplied local date', () => {
  assert.equal(getBackupFilename(new Date(2026, 6, 9)), 'pilot-app-backup-2026-07-09.json')
})

test('parses a valid backup and ignores unknown fields', () => {
  const result = parseBackup(
    JSON.stringify({
      schemaVersion: BACKUP_SCHEMA_VERSION,
      ...VALID_STATE,
      futureField: { ignored: true },
      sessionStats: {
        ...VALID_STATE.sessionStats,
        futureStat: 99,
      },
    }),
  )

  assert.deepEqual(result, {
    ok: true,
    data: {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      ...VALID_STATE,
    },
  })
})

test('reports malformed JSON without attempting shape validation', () => {
  for (const raw of ['', '{', 'NaN']) {
    assert.deepEqual(parseBackup(raw), { ok: false, error: 'invalid-json' })
  }
})

test('checks schemaVersion before the remaining payload shape', () => {
  const unsupportedPayloads = [
    null,
    {},
    { schemaVersion: '1' },
    {
      schemaVersion: 2,
      counter: null,
      theme: 'unknown',
      sessionStats: null,
    },
  ]

  for (const payload of unsupportedPayloads) {
    assert.deepEqual(parseBackup(JSON.stringify(payload)), {
      ok: false,
      error: 'unsupported-schema-version',
    })
  }
})

test('rejects invalid counter, theme and session statistics without returning data', () => {
  const invalidPayloads = [
    { ...VALID_STATE, counter: -1 },
    { ...VALID_STATE, counter: 1.5 },
    { ...VALID_STATE, counter: null },
    { ...VALID_STATE, theme: 'sepia' },
    { ...VALID_STATE, theme: null },
    { ...VALID_STATE, sessionStats: null },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, clicks: -1 } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, clicks: 1.5 } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, resets: -1 } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, resets: 1.5 } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, elapsedMs: -1 } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, elapsedMs: null } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, elapsedMs: Number.NaN } },
    { ...VALID_STATE, sessionStats: { ...VALID_STATE.sessionStats, elapsedMs: Number.POSITIVE_INFINITY } },
  ]

  for (const payload of invalidPayloads) {
    assert.deepEqual(
      parseBackup(JSON.stringify({ schemaVersion: BACKUP_SCHEMA_VERSION, ...payload })),
      { ok: false, error: 'invalid-shape' },
    )
  }

  assert.deepEqual(
    parseBackup(
      '{"schemaVersion":1,"counter":0,"theme":"light","sessionStats":{"clicks":0,"resets":0,"elapsedMs":1e309}}',
    ),
    { ok: false, error: 'invalid-shape' },
  )
})

test('rejects missing required state fields', () => {
  const payloads = [
    { schemaVersion: 1, theme: 'light', sessionStats: VALID_STATE.sessionStats },
    { schemaVersion: 1, counter: 0, sessionStats: VALID_STATE.sessionStats },
    { schemaVersion: 1, counter: 0, theme: 'light' },
    {
      schemaVersion: 1,
      counter: 0,
      theme: 'light',
      sessionStats: { resets: 0, elapsedMs: 0 },
    },
    {
      schemaVersion: 1,
      counter: 0,
      theme: 'light',
      sessionStats: { clicks: 0, elapsedMs: 0 },
    },
    {
      schemaVersion: 1,
      counter: 0,
      theme: 'light',
      sessionStats: { clicks: 0, resets: 0 },
    },
  ]

  for (const payload of payloads) {
    assert.deepEqual(parseBackup(JSON.stringify(payload)), {
      ok: false,
      error: 'invalid-shape',
    })
  }
})
