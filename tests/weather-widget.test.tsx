import './setup/jsdom-env.ts'

import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import React from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { WeatherWidget } from '../src/components/app/weather-widget.tsx'
import { writeWeatherCache } from '../src/lib/weather.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  cleanup()
  localStorage.clear()
  globalThis.fetch = originalFetch
})

test('renders fetched temperature, weather icon and Gdańsk label', async () => {
  let fetchCalls = 0
  globalThis.fetch = async () => {
    fetchCalls += 1
    return {
      ok: true,
      status: 200,
      json: async () => ({ main: { temp: 18.6 }, weather: [{ icon: '10d' }] }),
    } as Response
  }

  render(
    <React.StrictMode>
      <WeatherWidget apiKey="test-key" />
    </React.StrictMode>,
  )

  await screen.findByText('19°C')
  screen.getByText('Gdańsk')
  const icon = screen.getByRole('img', { name: 'Pogoda w Gdańsku' })
  assert.match(icon.getAttribute('src') ?? '', /\/10d@2x\.png$/)
  assert.equal(fetchCalls, 1)
})

test('keeps rendering the fallback when fetch fails', async () => {
  let fetchCalls = 0
  globalThis.fetch = async () => {
    fetchCalls += 1
    throw new Error('offline')
  }

  render(<WeatherWidget apiKey="test-key" />)

  await waitFor(() => assert.equal(fetchCalls, 1))
  screen.getByText('12°C')
  screen.getByText('Gdańsk')
  assert.match(
    screen.getByRole('img', { name: 'Pogoda w Gdańsku' }).getAttribute('src') ?? '',
    /\/03d@2x\.png$/,
  )
})

test('uses fresh localStorage cache without calling fetch', async () => {
  let fetchCalls = 0
  globalThis.fetch = async () => {
    fetchCalls += 1
    throw new Error('fetch should not run')
  }
  writeWeatherCache({
    temperatureC: 6.8,
    iconCode: '02n',
    locationName: 'Gdańsk',
    timestamp: Date.now(),
  })

  render(<WeatherWidget apiKey="test-key" />)

  await screen.findByText('7°C')
  screen.getByText('Gdańsk')
  assert.equal(fetchCalls, 0)
})
