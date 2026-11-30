// Fares: the base USD price times a factor for the departure weekday.
// VND = USD × factor × 26,000, rounded to 10,000 ₫.
import { weekdayOf } from './dates'
import type { IsoDate, Price, Weekday } from './types'

/** Indexed by `Date#getDay()`: Sun, Mon, Tue, Wed, Thu, Fri, Sat. */
export const WEEKDAY_FACTORS: Readonly<Record<Weekday, number>> = {
  0: 1.15,
  1: 0.96,
  2: 0.93,
  3: 0.95,
  4: 1.0,
  5: 1.12,
  6: 1.08,
}

export const USD_TO_VND = 26_000

export function priceFor(baseUsd: number, date: IsoDate): Price {
  const usd = baseUsd * WEEKDAY_FACTORS[weekdayOf(date)]
  return {
    usd: Math.round(usd),
    vnd: Math.round((usd * USD_TO_VND) / 10_000) * 10_000,
  }
}
