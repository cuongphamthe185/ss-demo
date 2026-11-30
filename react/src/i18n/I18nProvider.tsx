import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialLocale, saveLocale, translator, type Locale, type Vars } from '../core'
import { label, type LabelKey } from '../lib/labels'
import { formatters, I18nContext, type I18nValue } from './i18n-context'

export function I18nProvider({
  children,
  initial,
}: {
  children: ReactNode
  /** Forces the starting locale (tests); otherwise saved → browser → en. */
  initial?: Locale
}) {
  const [locale, setLocaleState] = useState<Locale>(() => initial ?? initialLocale())

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    saveLocale(next)
  }, [])

  const value = useMemo<I18nValue>(() => {
    const { t, tn } = translator(locale)
    const l = (key: LabelKey, vars?: Vars) => label(locale, key, vars)
    return { locale, setLocale, t, tn, l, fmt: formatters(locale) }
  }, [locale, setLocale])

  return <I18nContext value={value}>{children}</I18nContext>
}
