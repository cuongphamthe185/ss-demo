// Locale-aware formatting with Intl. Prices: VND for `vi`, USD for `en`.
// Times and dates: each airport's IANA time zone, 24-hour clock.
// Intl formatters are costly to build, so each one is made once and cached
// under a plain string key.
import { addDays, dayNumber } from './dates'
import { t, tn, type MessageKey } from './messages'
import { USD_TO_VND } from './pricing'
import type { DepartBand, IsoDate, Locale, Price, UtcMs, Weekday } from './types'

/** BCP 47 tag for dates and text: Vietnamese, or British English (17 Dec, 24-hour). */
export function intlLocale(locale: Locale): string {
  return locale === 'vi' ? 'vi-VN' : 'en-GB'
}

const formatters = new Map<string, unknown>()

/** The formatter cached under `key`, built by `make` the first time. */
function cached<T>(key: string, make: () => T): T {
  let f = formatters.get(key) as T | undefined
  if (f === undefined) {
    f = make()
    formatters.set(key, f)
  }
  return f
}

/** The currency shown for a locale. */
export function currencyOf(locale: Locale): 'VND' | 'USD' {
  return locale === 'vi' ? 'VND' : 'USD'
}

const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const VND_COMPACT = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export interface PriceFormatOptions {
  /** Show the currency symbol (default true); `false` gives "20.840.000" / "742". */
  readonly symbol?: boolean
}

function money(format: Intl.NumberFormat, amount: number, options?: PriceFormatOptions): string {
  if (options?.symbol !== false) return format.format(amount)
  let text = ''
  for (const p of format.formatToParts(amount)) if (p.type !== 'currency') text += p.value
  return text.trim()
}

/** "19.290.000 ₫" (vi) or "$742" (en); `{ symbol: false }` drops the symbol. */
export function formatPrice(price: Price, locale: Locale, options?: PriceFormatOptions): string {
  return locale === 'vi' ? money(VND, price.vnd, options) : money(USD, price.usd, options)
}

/**
 * A USD amount (e.g. a max-price slider value, already including any weekday
 * factor) in the locale's currency: VND = USD × 26,000 rounded to 10,000.
 */
export function formatUsdAmount(usd: number, locale: Locale, options?: PriceFormatOptions): string {
  return formatPrice(
    { usd: Math.round(usd), vnd: Math.round((usd * USD_TO_VND) / 10_000) * 10_000 },
    locale,
    options,
  )
}

/** A compact price for tight spots: "19,3 Tr ₫" / "$742"; `{ symbol: false }` drops the symbol. */
export function formatPriceCompact(price: Price, locale: Locale, options?: PriceFormatOptions): string {
  return locale === 'vi' ? money(VND_COMPACT, price.vnd, options) : money(USD, price.usd, options)
}

export function formatNumber(n: number, locale: Locale): string {
  return cached(`n|${locale}`, () => new Intl.NumberFormat(intlLocale(locale))).format(n)
}

/** "07:10" in the airport's time zone. */
export function formatTime(utc: UtcMs, timeZone: string, locale: Locale): string {
  return cached(
    `time|${locale}|${timeZone}`,
    () =>
      new Intl.DateTimeFormat(intlLocale(locale), {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
  ).format(utc)
}

export type DateStyle = 'short' | 'long' | 'weekday' | 'day'

const DATE_STYLES: Record<Locale, Record<DateStyle, Intl.DateTimeFormatOptions>> = {
  // "Sat 19 Dec" · "Saturday, 19 December 2026" · "Sat" · "19 Dec"
  en: {
    short: { weekday: 'short', day: 'numeric', month: 'short' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    weekday: { weekday: 'short' },
    day: { day: 'numeric', month: 'short' },
  },
  // "Thứ 7, 19/12" · "Thứ Bảy, 19 tháng 12, 2026" · "Thứ 7" · "19/12"
  vi: {
    short: { weekday: 'short', day: '2-digit', month: '2-digit' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    weekday: { weekday: 'short' },
    day: { day: '2-digit', month: '2-digit' },
  },
}

/**
 * A date with its weekday. Pass an instant with the airport's `timeZone`, or
 * a calendar date (`YYYY-MM-DD`, shown as is). The `day` style is built from
 * the parts ("19/12" / "19 Dec"), since runtimes disagree on vi-VN's
 * separator (Node and Chromium print "19-12").
 */
export function formatDate(
  value: UtcMs | IsoDate,
  locale: Locale,
  style: DateStyle = 'short',
  timeZone?: string,
): string {
  // A calendar date: noon UTC of that date, read back in UTC
  const calendar = typeof value === 'string'
  const zone = calendar ? 'UTC' : timeZone
  const instant = calendar ? dayNumber(value) * 86_400_000 + 43_200_000 : value
  const format = cached(
    `date|${locale}|${style}|${zone ?? ''}`,
    () => new Intl.DateTimeFormat(intlLocale(locale), { ...DATE_STYLES[locale][style], timeZone: zone }),
  )
  if (style !== 'day') return format.format(instant)
  let day = ''
  let month = ''
  for (const p of format.formatToParts(instant)) {
    if (p.type === 'day') day = p.value
    else if (p.type === 'month') month = p.value
  }
  return locale === 'vi' ? `${day}/${month}` : `${day} ${month}`
}

/** "13h 35m" / "13 giờ 35 phút"; whole hours drop the minutes. */
export function formatDuration(totalMin: number, locale: Locale): string {
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return t(locale, 'durationM', { m })
  if (m === 0) return t(locale, 'durationH', { h })
  return t(locale, 'durationHm', { h, m })
}

/** "+1" for an arrival on a later day, "" for the same day. */
export function formatDayOffset(days: number): string {
  return days > 0 ? `+${days}` : days < 0 ? `${days}` : ''
}

/** Country name of an ISO 3166-1 alpha-2 code ("GB" → "United Kingdom" / "Vương quốc Anh"). */
export function countryName(code: string, locale: Locale): string {
  try {
    return (
      cached(`region|${locale}`, () => new Intl.DisplayNames([intlLocale(locale)], { type: 'region' })).of(
        code,
      ) ?? code
    )
  } catch {
    return code
  }
}

/** "Tue, Thu, Sat and Sun" / "Thứ 3, Thứ 5, Thứ 7 và CN" (Monday first); "daily" when all 7. */
export function formatWeekdays(days: readonly Weekday[], locale: Locale): string {
  if (new Set(days).size === 7) return t(locale, 'daily')
  const monday: IsoDate = '2026-12-14'
  const ordered = [...new Set(days)].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
  const names = ordered.map((d) => formatDate(addDays(monday, (d + 6) % 7), locale, 'weekday'))
  return formatList(names, locale)
}

/** "A, B and C" / "A, B và C". */
export function formatList(items: readonly string[], locale: Locale): string {
  return cached(
    `list|${locale}`,
    () => new Intl.ListFormat(intlLocale(locale), { style: 'long', type: 'conjunction' }),
  ).format(items)
}

/** The message key naming each HAN departure band (Night, Morning…). */
export const BAND_KEYS: Readonly<Record<DepartBand, MessageKey>> = {
  '00-06': 'band0006',
  '06-12': 'band0612',
  '12-18': 'band1218',
  '18-24': 'band1824',
}

/** "00–06" (en dash) for the band "00-06". */
export function formatBand(band: DepartBand): string {
  return band.replace('-', '–')
}

/** "VN 55" → "VN55", as printed on a boarding pass. */
export function compactFlightNumber(flightNumber: string): string {
  return flightNumber.replace(/\s+/g, '')
}

/** "Nonstop" / "Bay thẳng", or "2 stops" / "2 điểm dừng". */
export function stopsLabel(locale: Locale, stops: number): string {
  return stops === 0 ? t(locale, 'nonstop') : tn(locale, 'stops', stops)
}
