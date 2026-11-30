// Filtering, sorting, the Best/Cheapest/Fastest summary, filter options and
// the 7-day price strip. Pure functions over Itinerary[].
import type { AllianceName } from 'soaring-symbols'
import { LONDON_AIRPORTS } from './airports'
import { FLIGHTS } from './flights'
import { buildItineraries, DEPART_BANDS, operatesOn } from './itinerary'
import { priceFor } from './pricing'
import type {
  DayPrice,
  DepartBand,
  Filters,
  IsoDate,
  Itinerary,
  Price,
  SortKey,
  Summary,
} from './types'

export const SORT_KEYS: readonly SortKey[] = ['best', 'price', 'duration', 'departure', 'arrival']

export const BEST_PRICE_WEIGHT = 0.55
export const BEST_DURATION_WEIGHT = 0.45

export function defaultFilters(): Filters {
  return {
    stops: [],
    airlines: [],
    alliances: [],
    arrivalAirports: [],
    departBands: [],
    maxPriceUsd: null,
    maxDurationMin: null,
  }
}

/** How many filter groups are narrowing the results (for "Filters · N"). */
export function countActiveFilters(f: Filters): number {
  return (
    [f.stops, f.airlines, f.alliances, f.arrivalAirports, f.departBands].filter((g) => g.length > 0)
      .length +
    (f.maxPriceUsd !== null ? 1 : 0) +
    (f.maxDurationMin !== null ? 1 : 0)
  )
}

export function matchesFilters(it: Itinerary, f: Filters): boolean {
  if (f.stops.length && !f.stops.includes(it.stops)) return false
  if (f.airlines.length && !it.carriers.some((c) => f.airlines.includes(c))) return false
  if (
    f.alliances.length &&
    !(it.allCarriersAllied && it.alliances.every((a) => f.alliances.includes(a)))
  )
    return false
  if (f.arrivalAirports.length && !f.arrivalAirports.includes(it.arrivalAirport.code)) return false
  if (f.departBands.length && !f.departBands.includes(it.departBand)) return false
  if (f.maxPriceUsd !== null && it.price.usd > f.maxPriceUsd) return false
  if (f.maxDurationMin !== null && it.totalMin > f.maxDurationMin) return false
  return true
}

/**
 * The itineraries matching every active filter group. Within a group the
 * choices are alternatives; `airlines` matches an itinerary with any selected
 * marketing carrier, `alliances` one whose carriers all belong to selected
 * alliances (so an airline without an alliance never matches it).
 */
export function applyFilters(list: readonly Itinerary[], f: Filters): Itinerary[] {
  return list.filter((it) => matchesFilters(it, f))
}

/** Toggle a value in a filter group (returns a new array). */
export function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}

interface Minima {
  readonly price: number
  readonly duration: number
}

function minima(list: readonly Itinerary[]): Minima {
  let price = Infinity
  let duration = Infinity
  for (const it of list) {
    if (it.price.usd < price) price = it.price.usd
    if (it.totalMin < duration) duration = it.totalMin
  }
  return { price, duration }
}

const bestScore = (it: Itinerary, min: Minima): number =>
  BEST_PRICE_WEIGHT * (it.price.usd / min.price) + BEST_DURATION_WEIGHT * (it.totalMin / min.duration)

/** The "best" score of each itinerary: 0.55 × price / min price + 0.45 × duration / min duration (lower is better). */
export function bestScores(list: readonly Itinerary[]): Map<string, number> {
  const scores = new Map<string, number>()
  if (!list.length) return scores
  const min = minima(list)
  for (const it of list) scores.set(it.id, bestScore(it, min))
  return scores
}

type Compare = (a: Itinerary, b: Itinerary) => number

const byId: Compare = (a, b) => a.id.localeCompare(b.id)
const byPrice: Compare = (a, b) => a.price.usd - b.price.usd
const byDuration: Compare = (a, b) => a.totalMin - b.totalMin

/** The full order of a sort key: its own criterion, then price, duration, id. */
function comparator(key: SortKey, list: readonly Itinerary[]): Compare {
  const primary = primaryOrder(key, list)
  return (a, b) => primary(a, b) || byPrice(a, b) || byDuration(a, b) || byId(a, b)
}

function primaryOrder(key: SortKey, list: readonly Itinerary[]): Compare {
  switch (key) {
    case 'best': {
      const scores = bestScores(list)
      return (a, b) => (scores.get(a.id) ?? 0) - (scores.get(b.id) ?? 0)
    }
    case 'price':
      return byPrice
    case 'duration':
      return byDuration
    case 'departure':
      return (a, b) => a.departUtc - b.departUtc
    case 'arrival':
      return (a, b) => a.arriveUtc - b.arriveUtc
  }
}

/** A sorted copy. Ties fall back to price, then duration, then id. */
export function sortItineraries(list: readonly Itinerary[], key: SortKey): Itinerary[] {
  return [...list].sort(comparator(key, list))
}

/**
 * Best, cheapest and fastest of a list (undefined when it is empty): the
 * first item of sortItineraries() for 'best', 'price' and 'duration', found
 * in one pass instead of three sorts.
 */
export function summarize(list: readonly Itinerary[]): Summary {
  const byBest = comparator('best', list)
  const byPriceFull = comparator('price', list)
  const byDurationFull = comparator('duration', list)
  let best: Itinerary | undefined
  let cheapest: Itinerary | undefined
  let fastest: Itinerary | undefined
  for (const it of list) {
    if (!best || byBest(it, best) < 0) best = it
    if (!cheapest || byPriceFull(it, cheapest) < 0) cheapest = it
    if (!fastest || byDurationFull(it, fastest) < 0) fastest = it
  }
  return { best, cheapest, fastest }
}

/** What a row can be tagged with; each app picks which to show and how. */
export interface ItineraryTags {
  /** The summary's best / cheapest / fastest is this itinerary. */
  readonly best: boolean
  readonly cheapest: boolean
  readonly fastest: boolean
  /** Some layover is short (< 100 min), long (> 6 h) or overnight. */
  readonly shortLayover: boolean
  readonly longLayover: boolean
  readonly overnight: boolean
}

export function itineraryTags(it: Itinerary, summary: Summary): ItineraryTags {
  return {
    best: summary.best?.id === it.id,
    cheapest: summary.cheapest?.id === it.id,
    fastest: summary.fastest?.id === it.id,
    shortLayover: it.layovers.some((l) => l.short),
    longLayover: it.layovers.some((l) => l.long),
    overnight: it.layovers.some((l) => l.overnight),
  }
}

export interface AirlineOption {
  readonly code: string
  /** Itineraries with this marketing carrier. */
  readonly count: number
  readonly minPrice: Price
}

export interface CountOption<T> {
  readonly value: T
  readonly count: number
}

export interface FilterOptions {
  readonly stops: readonly CountOption<number>[]
  /** Marketing carriers, by lowest price. */
  readonly airlines: readonly AirlineOption[]
  readonly alliances: readonly CountOption<AllianceName>[]
  readonly arrivalAirports: readonly CountOption<string>[]
  readonly departBands: readonly CountOption<DepartBand>[]
  /** Price bounds in USD, for a slider. */
  readonly priceUsd: { readonly min: number; readonly max: number }
  /** Duration bounds in minutes, for a slider. */
  readonly durationMin: { readonly min: number; readonly max: number }
}

function counted<T>(values: readonly T[], order?: readonly T[]): CountOption<T>[] {
  const counts = new Map<T, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  const keys = order ? order.filter((k) => counts.has(k)) : [...counts.keys()]
  return keys.map((value) => ({ value, count: counts.get(value) ?? 0 }))
}

/** What the filter UI can offer for a list (typically the unfiltered one). */
export function filterOptions(list: readonly Itinerary[]): FilterOptions {
  const airlines = new Map<string, { count: number; minPrice: Price }>()
  for (const it of list) {
    for (const code of it.carriers) {
      const cur = airlines.get(code)
      if (!cur) airlines.set(code, { count: 1, minPrice: it.price })
      else {
        cur.count += 1
        if (it.price.usd < cur.minPrice.usd) cur.minPrice = it.price
      }
    }
  }
  const prices = list.map((i) => i.price.usd)
  const durations = list.map((i) => i.totalMin)
  return {
    stops: counted(
      list.map((i) => i.stops),
      [...new Set(list.map((i) => i.stops))].sort((a, b) => a - b),
    ),
    airlines: [...airlines.entries()]
      .map(([code, v]) => ({ code, ...v }))
      .sort((a, b) => a.minPrice.usd - b.minPrice.usd || a.code.localeCompare(b.code)),
    alliances: counted(list.flatMap((i) => i.alliances)).sort((a, b) =>
      a.value.localeCompare(b.value),
    ),
    arrivalAirports: counted(
      list.map((i) => i.arrivalAirport.code),
      LONDON_AIRPORTS,
    ),
    departBands: counted(
      list.map((i) => i.departBand),
      DEPART_BANDS,
    ),
    priceUsd: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
    durationMin: {
      min: durations.length ? Math.min(...durations) : 0,
      max: durations.length ? Math.max(...durations) : 0,
    },
  }
}

/** The lowest of a day's prices: strict `<` in USD, so the first in table order wins a tie. */
function lowest(prices: readonly Price[]): { min: Price | null; count: number } {
  let min: Price | null = null
  for (const p of prices) if (min === null || p.usd < min.usd) min = p
  return { min, count: prices.length }
}

function dayPriceList(date: IsoDate, filters?: Filters): Price[] {
  // Without filters only the price matters: skip building the itineraries
  if (!filters) return FLIGHTS.filter((f) => operatesOn(f, date)).map((f) => priceFor(f.priceUsd, date))
  return buildItineraries(date)
    .filter((it) => matchesFilters(it, filters))
    .map((it) => it.price)
}

/**
 * Lowest price per day for the date strip, counting only itineraries that
 * operate on that weekday and (optionally) match `filters`, with each day's
 * place in the window (`level`, `aboveCheapestPct`).
 */
export function dayPrices(dates: readonly IsoDate[], filters?: Filters): DayPrice[] {
  const days = dates.map((date) => ({ date, ...lowest(dayPriceList(date, filters)) }))
  let lo = Infinity
  let hi = -Infinity
  for (const d of days) {
    if (d.min === null) continue
    if (d.min.usd < lo) lo = d.min.usd
    if (d.min.usd > hi) hi = d.min.usd
  }
  return days.map((d) => {
    if (d.min === null) return { ...d, cheapest: false, level: 0, aboveCheapestPct: null }
    const cheapest = d.min.usd === lo
    return {
      ...d,
      cheapest,
      level: hi > lo ? (d.min.usd - lo) / (hi - lo) : 0,
      aboveCheapestPct: cheapest ? 0 : Math.max(1, Math.round((d.min.usd / lo - 1) * 100)),
    }
  })
}
