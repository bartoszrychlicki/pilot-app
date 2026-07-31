import { useCallback, useState } from 'react'
import { BackupPanel } from '@/components/app/backup-panel'
import { ChangelogSection } from '@/components/app/changelog-section'
import { CounterCard } from '@/components/app/counter-card'
import { SiteFooter } from '@/components/app/site-footer'
import { StatsPanel } from '@/components/app/stats-panel'
import { ThemeToggle } from '@/components/app/theme-toggle'
import { WeatherWidget } from '@/components/app/weather-widget'
import { Hero } from '@/components/br/hero'
import { Section, SectionHead } from '@/components/br/section-head'
import { useBRTheme } from '@/components/br/theme-provider'
import { Topbar } from '@/components/br/topbar'
import { useSessionStats } from '@/hooks/use-session-stats'
import type { AppStateBackup } from '@/lib/backup'
import { readStoredCounter, STORAGE_KEY } from '@/lib/counter'
import { applyTheme, getCurrentTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme'

const TOPBAR_LINKS = [
  { label: 'Start', href: '#welcome', active: true },
  { label: 'Licznik', href: '#counter' },
  { label: 'Changelog', href: '#changelog' },
]

function readInitialCounter(): number {
  try {
    return readStoredCounter(localStorage.getItem(STORAGE_KEY))
  } catch {
    return 0
  }
}

export function App() {
  const [counter, setCounter] = useState(readInitialCounter)
  const [theme, setThemeState] = useState(getCurrentTheme)
  const { setTweak } = useBRTheme()
  const stats = useSessionStats()

  const handleThemeChange = useCallback(
    (nextTheme: Theme) => {
      applyTheme(nextTheme)
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
      } catch {
        // The visual theme remains functional without storage.
      }
      setThemeState(nextTheme)
      setTweak('theme', nextTheme)
    },
    [setTweak],
  )

  const handleImport = useCallback(
    (backup: AppStateBackup) => {
      setCounter(backup.counter)
      handleThemeChange(backup.theme)
      stats.restore(backup.sessionStats)
    },
    [handleThemeChange, stats],
  )

  return (
    <div className="app-shell">
      <div className="app-topbar">
        <Topbar brand="pilot-app" links={TOPBAR_LINKS} />
        <div className="app-topbar__action">
          <WeatherWidget />
          <ThemeToggle theme={theme} onThemeChange={handleThemeChange} />
        </div>
      </div>
      <main className="app-main">
        <div id="welcome" className="app-hero">
          <Hero />
        </div>
        <Section id="counter">
          <SectionHead
            idx="01"
            eyebrow="Demo"
            title="Witamy w pilot-app"
            lede="Prosta aplikacja demonstracyjna, w której rozwijamy i prezentujemy kolejne funkcje projektu."
          />
          <div className="app-dashboard">
            <CounterCard
              value={counter}
              onValueChange={setCounter}
              clickCount={stats.clicks}
              onIncrement={stats.recordIncrement}
              onReset={stats.recordReset}
            />
            <StatsPanel stats={stats} />
            <BackupPanel
              counter={counter}
              theme={theme}
              sessionStats={stats}
              onImportConfirmed={handleImport}
            />
          </div>
        </Section>
        <ChangelogSection />
      </main>
      <SiteFooter />
    </div>
  )
}
