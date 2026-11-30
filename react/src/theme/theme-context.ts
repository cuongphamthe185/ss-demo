import { createContext, useContext } from 'react'
import type { Theme } from '../core'

export interface ThemeValue {
  readonly theme: Theme
  toggleTheme(): void
}

export const ThemeContext = createContext<ThemeValue | null>(null)

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme() needs a <ThemeProvider>')
  return value
}
