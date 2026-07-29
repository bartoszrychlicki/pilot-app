import { useRef, useState, type ChangeEvent } from 'react'
import { Badge, Card, Dialog, StatCard } from '@/components/br/primitives'
import { Button } from '@/components/ui/button'
import type { SessionStatsSnapshot } from '@/hooks/use-session-stats'
import {
  getBackupFilename,
  parseBackup,
  serializeBackup,
  type AppStateBackup,
  type ParseBackupResult,
} from '@/lib/backup'
import { formatDuration } from '@/lib/stats'
import type { Theme } from '@/lib/theme'

interface BackupPanelProps {
  counter: number
  theme: Theme
  sessionStats: SessionStatsSnapshot
  onImportConfirmed: (backup: AppStateBackup) => void
}

const IMPORT_ERROR_MESSAGES: Record<
  Extract<ParseBackupResult, { ok: false }>['error'],
  string
> = {
  'invalid-json': 'Plik nie zawiera poprawnego JSON.',
  'invalid-shape': 'Plik ma nieprawidłową strukturę danych.',
  'unsupported-schema-version': 'Nieobsługiwana wersja pliku.',
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('FileReader failed'))
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('FileReader returned a non-text result'))
      }
    }
    reader.readAsText(file)
  })
}

export function BackupPanel({
  counter,
  theme,
  sessionStats,
  onImportConfirmed,
}: BackupPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState('')
  const [pendingBackup, setPendingBackup] = useState<AppStateBackup | null>(null)

  function resetFileInput() {
    if (inputRef.current !== null) {
      inputRef.current.value = ''
    }
  }

  function handleExport() {
    const serialized = serializeBackup({
      counter,
      theme,
      sessionStats: {
        clicks: sessionStats.clicks,
        resets: sessionStats.resets,
        elapsedMs: sessionStats.elapsedMs,
      },
    })
    const url = URL.createObjectURL(new Blob([serialized], { type: 'application/json' }))
    const link = document.createElement('a')

    try {
      link.href = url
      link.download = getBackupFilename()
      document.body.append(link)
      link.click()
      setFeedback('Kopia danych została wyeksportowana.')
    } finally {
      link.remove()
      URL.revokeObjectURL(url)
    }
  }

  function openFilePicker() {
    setFeedback('')
    resetFileInput()
    inputRef.current?.click()
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]

    if (file === undefined) {
      input.value = ''
      return
    }

    try {
      const result = parseBackup(await readFileAsText(file))
      if (!result.ok) {
        setFeedback(IMPORT_ERROR_MESSAGES[result.error])
        return
      }

      setFeedback('')
      setPendingBackup(result.data)
    } catch {
      setFeedback('Nie udało się odczytać pliku.')
    } finally {
      input.value = ''
    }
  }

  function cancelImport() {
    setPendingBackup(null)
    resetFileInput()
  }

  function confirmImport() {
    if (pendingBackup === null) return

    onImportConfirmed(pendingBackup)
    setPendingBackup(null)
    setFeedback('Dane zostały zaimportowane.')
    resetFileInput()
  }

  return (
    <>
      <Card className="counter-card col-span-full" aria-label="Kopia zapasowa danych">
        <div className="counter-card__heading">
          <h3>Kopia zapasowa</h3>
          <Badge variant="accent">JSON</Badge>
        </div>
        <div className="counter-card__actions">
          <Button
            type="button"
            variant="outline"
            className="counter-card__secondary"
            onClick={handleExport}
          >
            Eksportuj dane
          </Button>
          <Button
            type="button"
            variant="outline"
            className="counter-card__secondary"
            onClick={openFilePicker}
          >
            Importuj dane
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="application/json"
            aria-label="Wybierz plik kopii zapasowej"
            hidden
            onChange={(event) => void handleFileChange(event)}
          />
        </div>
        <p className="counter-card__hint">
          Eksport obejmuje licznik, statystyki sesji i ustawienie motywu.
        </p>
        <span className="counter-card__feedback" aria-live="polite">
          {feedback}
        </span>
      </Card>

      <Dialog
        open={pendingBackup !== null}
        onClose={cancelImport}
        title="Zastąpić bieżące dane?"
        description="Import bezpowrotnie zastąpi aktualny licznik, statystyki sesji i motyw."
        footer={
          <>
            <Button type="button" variant="outline" onClick={cancelImport}>
              Anuluj
            </Button>
            <Button type="button" onClick={confirmImport}>
              Zastąp dane
            </Button>
          </>
        }
      >
        {pendingBackup === null ? null : (
          <div className="stats-grid">
            <StatCard label="Licznik" value={pendingBackup.counter} />
            <StatCard
              label="Motyw"
              value={pendingBackup.theme === 'dark' ? 'Ciemny' : 'Jasny'}
            />
            <StatCard label="Kliknięcia" value={pendingBackup.sessionStats.clicks} />
            <StatCard label="Resety" value={pendingBackup.sessionStats.resets} />
            <StatCard
              label="Czas sesji"
              value={formatDuration(pendingBackup.sessionStats.elapsedMs)}
            />
          </div>
        )}
      </Dialog>
    </>
  )
}
