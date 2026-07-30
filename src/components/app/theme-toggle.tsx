import { Button } from '@/components/ui/button'
import { applyTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme'

interface ThemeToggleProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

export function ThemeToggle({ theme, onThemeChange }: ThemeToggleProps) {
  const label = theme === 'dark' ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny'

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark'
        applyTheme(nextTheme)
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
        } catch {
          // The visual toggle remains functional without storage.
        }
        onThemeChange(nextTheme)
      }}
    >
      <span aria-hidden="true">{theme === 'dark' ? '🌙' : '☀️'}</span>
    </Button>
  )
}
