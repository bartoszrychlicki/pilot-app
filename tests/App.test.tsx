import './setup/jsdom-env.ts'

import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import React from 'react'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { App } from '../src/App.tsx'
import { BRThemeProvider } from '../src/components/br/theme-provider.tsx'

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.dataset.theme = 'light'
})

function renderApp() {
  return render(
    <BRThemeProvider>
      <App />
    </BRThemeProvider>,
  )
}

function getFileInput(): HTMLInputElement {
  return screen.getByLabelText('Wybierz plik kopii zapasowej') as HTMLInputElement
}

function chooseFile(input: HTMLInputElement, file: File) {
  fireEvent.change(input, { target: { files: [file] } })
}

function readBlobAsText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read exported blob'))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsText(blob)
  })
}

function captureAppState() {
  return {
    counter: screen.getByRole('button', { name: /Licznik:/ }).textContent,
    stats: screen.getByLabelText('Statystyki sesji').textContent,
    themeToggle: screen
      .getByRole('button', { name: /Przełącz na tryb/ })
      .getAttribute('aria-label'),
    domTheme: document.documentElement.dataset.theme,
    storage: {
      counter: localStorage.getItem('pilot-counter'),
      theme: localStorage.getItem('pilot-theme'),
      tweaks: localStorage.getItem('br-tweaks-v1'),
    },
    location: window.location.href,
  }
}

test('renders all preserved features on one BR-UI screen', () => {
  renderApp()

  screen.getByText('Atelier of')
  screen.getByRole('heading', { name: 'Witamy w pilot-app' })
  const counter = screen.getByRole('button', { name: /Licznik: 0/ })
  const stats = screen.getByLabelText('Statystyki sesji')
  screen.getByText(/Dokonane zmiany w projekcie/)
  screen.getByRole('contentinfo', { name: 'Informacje o aplikacji' })
  screen.getByRole('button', { name: /Przełącz na tryb/ })
  screen.getByRole('button', { name: 'Eksportuj dane' })
  screen.getByRole('button', { name: 'Importuj dane' })

  fireEvent.click(counter)
  assert.ok(within(stats).getByText('1'))
})

test('exports the current complete state to a dated JSON file', async (t) => {
  let exportedBlob: Blob | null = null
  let downloadName = ''
  let revokedUrl = ''
  const originalCreateObjectURL = URL.createObjectURL
  const originalRevokeObjectURL = URL.revokeObjectURL
  const anchorPrototype = window.HTMLAnchorElement.prototype
  const originalAnchorClick = anchorPrototype.click

  URL.createObjectURL = (blob) => {
    exportedBlob = blob
    return 'blob:exported'
  }
  URL.revokeObjectURL = (url) => {
    revokedUrl = url
  }
  anchorPrototype.click = function click() {
    downloadName = this.download
  }
  t.after(() => {
    URL.createObjectURL = originalCreateObjectURL
    URL.revokeObjectURL = originalRevokeObjectURL
    anchorPrototype.click = originalAnchorClick
  })

  renderApp()
  const counter = screen.getByRole('button', { name: /Licznik: 0/ })
  fireEvent.click(counter)
  fireEvent.click(counter)
  fireEvent.click(screen.getByRole('button', { name: 'Przełącz na tryb ciemny' }))
  fireEvent.click(screen.getByRole('button', { name: 'Eksportuj dane' }))

  assert.match(downloadName, /^pilot-app-backup-\d{4}-\d{2}-\d{2}\.json$/)
  assert.equal(revokedUrl, 'blob:exported')
  assert.notEqual(exportedBlob, null)
  const exported = JSON.parse(await readBlobAsText(exportedBlob!))
  assert.equal(exported.schemaVersion, 1)
  assert.equal(exported.counter, 2)
  assert.equal(exported.theme, 'dark')
  assert.equal(exported.sessionStats.clicks, 2)
  assert.equal(exported.sessionStats.resets, 0)
  assert.equal(typeof exported.sessionStats.elapsedMs, 'number')
  assert.ok(exported.sessionStats.elapsedMs >= 0)
})

test('imports the complete state after confirmation without reloading', async () => {
  renderApp()
  const originalLocation = window.location.href
  const input = getFileInput()
  const backup = new File(
    [
      JSON.stringify({
        schemaVersion: 1,
        counter: 17,
        theme: 'dark',
        sessionStats: {
          clicks: 6,
          resets: 2,
          elapsedMs: 65_000,
        },
      }),
    ],
    'backup.json',
    { type: 'application/json' },
  )

  chooseFile(input, backup)
  const dialog = await screen.findByRole('dialog')
  within(dialog).getByText('17')
  within(dialog).getByText('Ciemny')
  within(dialog).getByText('6')
  within(dialog).getByText('2')
  within(dialog).getByText('01:05')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Zastąp dane' }))

  await waitFor(() => {
    assert.match(screen.getByRole('button', { name: /Licznik:/ }).textContent ?? '', /Licznik: 17/)
    const stats = within(screen.getByLabelText('Statystyki sesji'))
    stats.getByText('6')
    stats.getByText('2')
    stats.getByText('01:05')
    assert.equal(document.documentElement.dataset.theme, 'dark')
    assert.equal(localStorage.getItem('pilot-counter'), '17')
    assert.equal(localStorage.getItem('pilot-theme'), 'dark')
    assert.equal(JSON.parse(localStorage.getItem('br-tweaks-v1') ?? '{}').theme, 'dark')
  })

  assert.equal(
    screen.getByRole('button', { name: 'Przełącz na tryb jasny' }).getAttribute('title'),
    'Przełącz na tryb jasny',
  )
  assert.equal(window.location.href, originalLocation)
  assert.equal(input.value, '')
})

test('keeps the complete state untouched when the selected file is malformed', async () => {
  renderApp()
  fireEvent.click(screen.getByRole('button', { name: /Licznik: 0/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Przełącz na tryb ciemny' }))
  const before = captureAppState()
  const input = getFileInput()

  chooseFile(input, new File(['{'], 'broken.json', { type: 'application/json' }))
  await screen.findByText('Plik nie zawiera poprawnego JSON.')

  assert.deepEqual(captureAppState(), before)
  assert.equal(input.value, '')
})

test('keeps the complete state untouched when import confirmation is cancelled', async () => {
  renderApp()
  fireEvent.click(screen.getByRole('button', { name: /Licznik: 0/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Przełącz na tryb ciemny' }))
  const before = captureAppState()
  const input = getFileInput()
  const backup = new File(
    [
      JSON.stringify({
        schemaVersion: 1,
        counter: 99,
        theme: 'light',
        sessionStats: { clicks: 20, resets: 10, elapsedMs: 20_000 },
      }),
    ],
    'valid.json',
    { type: 'application/json' },
  )

  chooseFile(input, backup)
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Anuluj' }))

  assert.equal(screen.queryByRole('dialog'), null)
  assert.deepEqual(captureAppState(), before)
  assert.equal(input.value, '')
})

test('reports an unsupported schema version before validating the payload shape', async () => {
  renderApp()
  const before = captureAppState()
  const input = getFileInput()

  chooseFile(
    input,
    new File(
      [JSON.stringify({ schemaVersion: 999, counter: null, sessionStats: null })],
      'future.json',
      { type: 'application/json' },
    ),
  )

  await screen.findByText('Nieobsługiwana wersja pliku.')
  assert.deepEqual(captureAppState(), before)
  assert.equal(input.value, '')
})

test('allows selecting the same file again after a failed import', async () => {
  renderApp()
  const input = getFileInput()
  const brokenFile = new File(['{'], 'broken.json', { type: 'application/json' })

  chooseFile(input, brokenFile)
  await screen.findByText('Plik nie zawiera poprawnego JSON.')
  assert.equal(input.value, '')

  fireEvent.click(screen.getByRole('button', { name: 'Importuj dane' }))
  assert.equal(screen.queryByText('Plik nie zawiera poprawnego JSON.'), null)
  chooseFile(input, brokenFile)

  await screen.findByText('Plik nie zawiera poprawnego JSON.')
  assert.equal(input.value, '')
})
