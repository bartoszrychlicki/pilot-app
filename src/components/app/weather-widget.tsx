import { useEffect, useState } from 'react'
import {
  FALLBACK_WEATHER,
  getGdanskWeather,
  getWeatherIconUrl,
  readWeatherCache,
  type WeatherSnapshot,
} from '@/lib/weather'

interface WeatherWidgetProps {
  apiKey?: string
}

const CONFIGURED_API_KEY = import.meta.env?.VITE_OPENWEATHERMAP_API_KEY

function formatTemperature(weather: WeatherSnapshot): string {
  return `${Math.round(weather.temperatureC)}°C`
}

export function WeatherWidget({
  apiKey = CONFIGURED_API_KEY,
}: WeatherWidgetProps = {}) {
  const [weather, setWeather] = useState(
    () => readWeatherCache() ?? FALLBACK_WEATHER,
  )

  useEffect(() => {
    let isActive = true

    void getGdanskWeather({ apiKey }).then((snapshot) => {
      if (isActive) {
        setWeather(snapshot)
      }
    })

    return () => {
      isActive = false
    }
  }, [apiKey])

  return (
    <div className="weather-widget" aria-label="Aktualna pogoda w Gdańsku">
      <img
        className="weather-widget__icon"
        src={getWeatherIconUrl(weather.iconCode)}
        alt="Pogoda w Gdańsku"
        width="32"
        height="32"
        decoding="async"
      />
      <span className="weather-widget__temperature">{formatTemperature(weather)}</span>
      <span className="weather-widget__location">{weather.locationName}</span>
    </div>
  )
}
