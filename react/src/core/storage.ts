// localStorage that never throws (private mode, blocked storage, SSR).
import type { Locale, Theme } from './types'

export const STORAGE_KEYS = {
  locale: 'ss-demo:locale',
  theme: 'ss-demo:theme',
} as const

export function safeGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function safeSet(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value)
  } catch {
    // Storage unavailable: the choice just isn't remembered
  }
}

export const isLocale = (v: unknown): v is Locale => v === 'vi' || v === 'en'
export const isTheme = (v: unknown): v is Theme => v === 'light' || v === 'dark'

/**
 * The starting locale: the saved one, else `vi` when the browser lists
 * Vietnamese, else `en`.
 */
export function initialLocale(
  languages: readonly string[] = typeof navigator === 'undefined'
    ? []
    : (navigator.languages ?? [navigator.language]),
): Locale {
  const saved = safeGet(STORAGE_KEYS.locale)
  if (isLocale(saved)) return saved
  return languages.some((l) => l?.toLowerCase().startsWith('vi')) ? 'vi' : 'en'
}

export function saveLocale(locale: Locale): void {
  safeSet(STORAGE_KEYS.locale, locale)
}

/** The saved theme, or `null` (each app picks its own default). */
export function savedTheme(): Theme | null {
  const saved = safeGet(STORAGE_KEYS.theme)
  return isTheme(saved) ? saved : null
}

export function saveTheme(theme: Theme): void {
  safeSet(STORAGE_KEYS.theme, theme)
}
