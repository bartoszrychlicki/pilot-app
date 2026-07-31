import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  FALLBACK_WEATHER,
  fetchGdanskWeather,
  getGdanskWeather,
  parseWeatherResponse,
  readWeatherCache,
  WEATHER_CACHE_KEY,
  WEATHER_CACHE_TTL_MS,
  writeWeatherCache,
} from '../src/lib/weather.ts'

function createStorage() {
  const values = new Map()
  return {
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
}

test('parses OpenWeatherMap data into a weather snapshot', () => {
  assert.deepEqual(
    parseWeatherResponse(
      {
        main: { temp: 18.6 },
        weather: [{ icon: '10d' }],
        name: 'Gdańsk',
      },
      123_456,
    ),
    {
      temperatureC: 18.6,
      iconCode: '10d',
      locationName: 'Gdańsk',
      timestamp: 123_456,
    },
  )
})

test('fetches current metric weather for Gdańsk with the supplied key', async () => {
  let requestedUrl = ''
  const fetcher = async (url) => {
    requestedUrl = String(url)
    return {
      ok: true,
      json: async () => ({ main: { temp: 7.4 }, weather: [{ icon: '04n' }] }),
    }
  }

  const snapshot = await fetchGdanskWeather('test key', fetcher, 99)

  assert.equal(snapshot.temperatureC, 7.4)
  assert.match(requestedUrl, /^https:\/\/api\.openweathermap\.org\/data\/2\.5\/weather\?/)
  assert.match(requestedUrl, /q=Gda%C5%84sk,PL/)
  assert.match(requestedUrl, /units=metric/)
  assert.match(requestedUrl, /lang=pl/)
  assert.match(requestedUrl, /appid=test%20key/)
})

test('uses a fresh cache and ignores an expired cache', () => {
  const storage = createStorage()
  const snapshot = {
    temperatureC: 5,
    iconCode: '02d',
    locationName: 'Gdańsk',
    timestamp: 1_000,
  }
  writeWeatherCache(snapshot, storage)

  assert.deepEqual(
    readWeatherCache(1_000 + WEATHER_CACHE_TTL_MS - 1, storage),
    snapshot,
  )
  assert.equal(readWeatherCache(1_000 + WEATHER_CACHE_TTL_MS, storage), null)
  assert.notEqual(storage.getItem(WEATHER_CACHE_KEY), null)
})

test('returns fallback without fetching when the API key is missing', async () => {
  let fetchCalls = 0
  const result = await getGdanskWeather({
    apiKey: '',
    fetcher: async () => {
      fetchCalls += 1
      throw new Error('fetch should not run')
    },
    storage: createStorage(),
  })

  assert.deepEqual(result, FALLBACK_WEATHER)
  assert.equal(fetchCalls, 0)
})

test('returns fallback and does not cache it when the request fails', async () => {
  const storage = createStorage()
  const result = await getGdanskWeather({
    apiKey: 'test-key',
    fetcher: async () => {
      throw new Error('offline')
    },
    storage,
  })

  assert.deepEqual(result, FALLBACK_WEATHER)
  assert.equal(storage.getItem(WEATHER_CACHE_KEY), null)
})
