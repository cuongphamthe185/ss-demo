import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { THEME_COLORS } from '../app-config'
import { isTheme, savedTheme, saveTheme, type Theme } from '../core'
import { ThemeContext, type ThemeValue } from './theme-context'

/** Flight Deck defaults to dark. */
const DEFAULT_THEME: Theme = 'dark'

function initialTheme(): Theme {
  // The inline script in index.html already applied it before paint
  if (typeof document !== 'undefined') {
    const applied = document.documentElement.dataset.theme
    if (isTheme(applied)) return applied
  }
  return savedTheme() ?? DEFAULT_THEME
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setThemeState(next)
    saveTheme(next)
  }, [theme])

  const value = useMemo<ThemeValue>(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext value={value}>{children}</ThemeContext>
}
