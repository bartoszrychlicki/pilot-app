import './setup/jsdom-env.ts'

import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import React, { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ThemeToggle } from '../src/components/app/theme-toggle.tsx'

function ThemeHarness() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  return <ThemeToggle theme={theme} onThemeChange={setTheme} />
}

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.dataset.theme = 'light'
})

test('switches theme, persistence, label, title and icon', () => {
  document.documentElement.dataset.theme = 'light'
  render(<ThemeHarness />)
  const toggle = screen.getByRole('button', { name: 'Przełącz na tryb ciemny' })
  assert.equal(toggle.getAttribute('title'), 'Przełącz na tryb ciemny')
  assert.match(toggle.textContent ?? '', /☀️/)

  fireEvent.click(toggle)
  assert.equal(document.documentElement.dataset.theme, 'dark')
  assert.equal(localStorage.getItem('pilot-theme'), 'dark')
  assert.equal(toggle.getAttribute('aria-label'), 'Przełącz na tryb jasny')
  assert.equal(toggle.getAttribute('title'), 'Przełącz na tryb jasny')
  assert.match(toggle.textContent ?? '', /🌙/)
})
