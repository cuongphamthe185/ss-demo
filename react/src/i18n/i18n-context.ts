import { createContext, useContext } from 'react'
import {
  countryName,
  formatDate,
  formatDuration,
  formatNumber,
  formatPrice,
  formatPriceCompact,
  formatTime,
  formatUsdAmount,
  type DateStyle,
  type IsoDate,
  type Locale,
  type MessageKey,
  type PluralKey,
  type Price,
  type UtcMs,
  type Vars,
} from '../core'
import type { LabelKey } from '../lib/labels'

/** Formatters bound to a locale. */
export function formatters(locale: Locale) {
  return {
    price: (price: Price) => formatPrice(price, locale),
    /** "19,3 Tr ₫" / "$742" for tight spots. */
    priceCompact: (price: Price) => formatPriceCompact(price, locale),
    usd: (usd: number) => formatUsdAmount(usd, locale),
    time: (utc: UtcMs, timeZone: string) => formatTime(utc, timeZone, locale),
    date: (value: UtcMs | IsoDate, style?: DateStyle, timeZone?: string) =>
      formatDate(value, locale, style, timeZone),
    duration: (minutes: number) => formatDuration(minutes, locale),
    country: (code: string) => countryName(code, locale),
    number: (n: number) => formatNumber(n, locale),
  }
}

export type Formatters = ReturnType<typeof formatters>

export interface I18nValue {
  readonly locale: Locale
  setLocale(locale: Locale): void
  t(key: MessageKey, vars?: Vars): string
  tn(key: PluralKey, n: number, vars?: Vars): string
  /** An app-only label (lib/labels.ts), interpolated like t(). */
  l(key: LabelKey, vars?: Vars): string
  readonly fmt: Formatters
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n() needs an <I18nProvider>')
  return value
}
