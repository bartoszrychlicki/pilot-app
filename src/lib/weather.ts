export interface WeatherSnapshot {
  temperatureC: number
  iconCode: string
  locationName: string
  timestamp: number
}

type WeatherStorage = Pick<Storage, 'getItem' | 'setItem'>

interface OpenWeatherMapResponse {
  main?: {
    temp?: unknown
  }
  weather?: Array<{
    icon?: unknown
  }>
}

interface GetGdanskWeatherOptions {
  apiKey?: string
  fetcher?: typeof fetch
  now?: number
  storage?: WeatherStorage
}

export const WEATHER_CACHE_KEY = 'pilot-weather:v1'
export const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000

const GDANSK_LOCATION_NAME = 'Gdańsk'
const OPENWEATHERMAP_ENDPOINT =
  'https://api.openweathermap.org/data/2.5/weather?q=Gda%C5%84sk,PL&units=metric&lang=pl'
const OPENWEATHERMAP_ICON_PATTERN = /^\d{2}[dn]$/

let pendingWeatherRequest: {
  apiKey: string
  request: Promise<WeatherSnapshot>
} | null = null

export const FALLBACK_WEATHER: WeatherSnapshot = Object.freeze({
  temperatureC: 12,
  iconCode: '03d',
  locationName: GDANSK_LOCATION_NAME,
  timestamp: 0,
})

function getConfiguredApiKey(): string | undefined {
  return import.meta.env?.VITE_OPENWEATHERMAP_API_KEY
}

function isWeatherSnapshot(value: unknown): value is WeatherSnapshot {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const snapshot = value as Partial<WeatherSnapshot>
  return (
    typeof snapshot.temperatureC === 'number' &&
    Number.isFinite(snapshot.temperatureC) &&
    typeof snapshot.iconCode === 'string' &&
    OPENWEATHERMAP_ICON_PATTERN.test(snapshot.iconCode) &&
    snapshot.locationName === GDANSK_LOCATION_NAME &&
    typeof snapshot.timestamp === 'number' &&
    Number.isFinite(snapshot.timestamp)
  )
}

export function parseWeatherResponse(payload: unknown, timestamp = Date.now()): WeatherSnapshot {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('OpenWeatherMap returned an invalid response')
  }

  const response = payload as OpenWeatherMapResponse
  const temperatureC = response.main?.temp
  const iconCode = response.weather?.[0]?.icon

  if (
    typeof temperatureC !== 'number' ||
    !Number.isFinite(temperatureC) ||
    typeof iconCode !== 'string' ||
    !OPENWEATHERMAP_ICON_PATTERN.test(iconCode)
  ) {
    throw new Error('OpenWeatherMap response is missing weather data')
  }

  return {
    temperatureC,
    iconCode,
    locationName: GDANSK_LOCATION_NAME,
    timestamp,
  }
}

export async function fetchGdanskWeather(
  apiKey: string | undefined = getConfiguredApiKey(),
  fetcher: typeof fetch = fetch,
  timestamp = Date.now(),
): Promise<WeatherSnapshot> {
  const normalizedApiKey = apiKey?.trim()
  if (!normalizedApiKey) {
    throw new Error('VITE_OPENWEATHERMAP_API_KEY is not configured')
  }

  const response = await fetcher(
    `${OPENWEATHERMAP_ENDPOINT}&appid=${encodeURIComponent(normalizedApiKey)}`,
  )
  if (!response.ok) {
    throw new Error(`OpenWeatherMap request failed with status ${response.status}`)
  }

  return parseWeatherResponse(await response.json(), timestamp)
}

export function readWeatherCache(
  now = Date.now(),
  storage?: WeatherStorage,
): WeatherSnapshot | null {
  try {
    const cached = (storage ?? localStorage).getItem(WEATHER_CACHE_KEY)
    if (cached === null) {
      return null
    }

    const snapshot: unknown = JSON.parse(cached)
    if (!isWeatherSnapshot(snapshot)) {
      return null
    }

    const age = now - snapshot.timestamp
    return age >= 0 && age < WEATHER_CACHE_TTL_MS ? snapshot : null
  } catch {
    return null
  }
}

export function writeWeatherCache(
  snapshot: WeatherSnapshot,
  storage?: WeatherStorage,
): void {
  try {
    (storage ?? localStorage).setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot))
  } catch {
    // Weather remains available without localStorage persistence.
  }
}

export async function getGdanskWeather({
  apiKey,
  fetcher,
  now = Date.now(),
  storage,
}: GetGdanskWeatherOptions = {}): Promise<WeatherSnapshot> {
  const cached = readWeatherCache(now, storage)
  if (cached !== null) {
    return cached
  }

  const resolvedApiKey = apiKey ?? getConfiguredApiKey()
  const requestKey = resolvedApiKey?.trim() ?? ''

  if (pendingWeatherRequest?.apiKey === requestKey) {
    return pendingWeatherRequest.request
  }

  const request = (async () => {
    try {
      const snapshot = await fetchGdanskWeather(resolvedApiKey, fetcher, now)
      writeWeatherCache(snapshot, storage)
      return snapshot
    } catch {
      return FALLBACK_WEATHER
    }
  })()

  pendingWeatherRequest = { apiKey: requestKey, request }
  void request.finally(() => {
    if (pendingWeatherRequest?.request === request) {
      pendingWeatherRequest = null
    }
  })

  return request
}

export function getWeatherIconUrl(iconCode: string): string {
  return `https://openweathermap.org/img/wn/${encodeURIComponent(iconCode)}@2x.png`
}
