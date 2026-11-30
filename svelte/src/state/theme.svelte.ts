// Light / dark theme (light by default for this app), saved with the core helpers.
import { isTheme, savedTheme, saveTheme, type Theme } from '../core'

const THEME_COLORS: Record<Theme, string> = { light: '#fff8f3', dark: '#1b1512' }

function startTheme(): Theme {
  const fromHtml = typeof document !== 'undefined' ? document.documentElement.dataset.theme : ''
  if (isTheme(fromHtml)) return fromHtml
  return savedTheme() ?? 'light'
}

function apply(theme: Theme) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

class ThemeState {
  current = $state<Theme>(startTheme())
  dark = $derived(this.current === 'dark')

  set(next: Theme) {
    this.current = next
    saveTheme(next)
    apply(next)
  }

  toggle() {
    this.set(this.current === 'dark' ? 'light' : 'dark')
  }
}

export const theme = new ThemeState()
