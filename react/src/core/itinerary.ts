// Turns the stored flights (flights.ts) into itineraries for one HAN-local
// departure date: UTC instants per segment, layovers and their flags,
// carriers, alliances and the weekday price.
import type { AllianceName } from 'soaring-symbols'
import { airlineOf, hubsOf } from './airline'
import { getAirport } from './airports'
import { dayNumber, weekdayOf, zonedParts, zonedTimeToUtc } from './dates'
import { FLIGHTS } from './flights'
import { priceFor } from './pricing'
import type {
  DepartBand,
  Itinerary,
  ItineraryData,
  IsoDate,
  Layover,
  Segment,
  UtcMs,
} from './types'

const MIN = 60_000

export const SHORT_LAYOVER_MIN = 100
export const LONG_LAYOVER_MIN = 6 * 60
export const OVERNIGHT_MIN_LAYOVER = 3 * 60

export const DEPART_BANDS: readonly DepartBand[] = ['00-06', '06-12', '12-18', '18-24']

export function departBandOf(hour: number): DepartBand {
  return DEPART_BANDS[Math.min(3, Math.floor(hour / 6))]
}

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)]

function layoverBetween(inbound: Segment, outbound: Segment): Layover {
  const airport = inbound.to
  const minutes = Math.round((outbound.departUtc - inbound.arriveUtc) / MIN)
  const hubOf = [inbound.operatingCarrier, outbound.operatingCarrier].find((c) =>
    hubsOf(c).includes(airport.code),
  )
  const crossesMidnight =
    zonedParts(inbound.arriveUtc, airport.timeZone).date !==
    zonedParts(outbound.departUtc, airport.timeZone).date
  return {
    airport,
    arriveUtc: inbound.arriveUtc,
    departUtc: outbound.departUtc,
    minutes,
    isHub: hubOf !== undefined,
    ...(hubOf ? { hubOf } : {}),
    short: minutes < SHORT_LAYOVER_MIN,
    long: minutes > LONG_LAYOVER_MIN,
    overnight: crossesMidnight && minutes >= OVERNIGHT_MIN_LAYOVER,
  }
}

export function operatesOn(data: ItineraryData, date: IsoDate): boolean {
  return data.operatingDays.includes(weekdayOf(date))
}

/** One itinerary departing HAN on `date` (whether or not it operates that weekday). */
export function buildItinerary(data: ItineraryData, date: IsoDate): Itinerary {
  const origin = getAirport(data.segments[0].from)
  let clock: UtcMs = zonedTimeToUtc(date, data.departLocal, origin.timeZone)
  const segments: Segment[] = data.segments.map((s, i) => {
    if (i > 0) clock += data.layoverMin[i - 1] * MIN
    const departUtc = clock
    clock += s.blockMin * MIN
    const operatingCarrier = s.operatedBy ?? s.carrier
    return {
      carrier: s.carrier,
      flightNumber: `${s.carrier} ${s.number}`,
      operatingCarrier,
      codeshare: operatingCarrier !== s.carrier,
      from: getAirport(s.from),
      to: getAirport(s.to),
      departUtc,
      arriveUtc: clock,
      blockMin: s.blockMin,
      aircraft: s.aircraft,
    }
  })
  const first = segments[0]
  const last = segments[segments.length - 1]
  const layovers = segments.slice(1).map((s, i) => layoverBetween(segments[i], s))
  const carriers = unique(segments.map((s) => s.carrier))
  const allianceList = carriers.map((c) => airlineOf(c).alliance)
  const departLocal = zonedParts(first.departUtc, first.from.timeZone)
  const arriveLocal = zonedParts(last.arriveUtc, last.to.timeZone)

  return {
    id: data.id,
    date,
    segments,
    layovers,
    departUtc: first.departUtc,
    arriveUtc: last.arriveUtc,
    departureAirport: first.from,
    arrivalAirport: last.to,
    dayOffset: dayNumber(arriveLocal.date) - dayNumber(departLocal.date),
    totalMin: Math.round((last.arriveUtc - first.departUtc) / MIN),
    stops: segments.length - 1,
    carriers,
    operatingCarriers: unique(segments.map((s) => s.operatingCarrier)),
    alliances: unique(allianceList.filter((a): a is AllianceName => a !== undefined)),
    allCarriersAllied: allianceList.every((a) => a !== undefined),
    codeshare: segments.some((s) => s.codeshare),
    departBand: departBandOf(departLocal.hour),
    price: priceFor(data.priceUsd, date),
    operatingDays: data.operatingDays,
    baggage: data.baggage,
  }
}

export interface BuildOptions {
  /** Also build itineraries that don't operate on that weekday (default false). */
  readonly includeNonOperating?: boolean
}

const MEMO_SIZE = 32
const memo = new Map<string, readonly Itinerary[]>()

/**
 * The itineraries departing HAN on `date`, in the table's order.
 *
 * Memoized per date (and `includeNonOperating`): the same arguments return
 * the same frozen array, so it can be compared by identity and must not be
 * mutated; sortItineraries / applyFilters already return copies.
 */
export function buildItineraries(date: IsoDate, options: BuildOptions = {}): readonly Itinerary[] {
  const all = options.includeNonOperating === true
  const key = `${date}|${all}`
  let list = memo.get(key)
  if (!list) {
    list = Object.freeze(
      FLIGHTS.filter((f) => all || operatesOn(f, date)).map((f) => buildItinerary(f, date)),
    )
    // Drop the oldest entry: a long session can't grow the cache without bound
    const oldest = memo.size >= MEMO_SIZE ? memo.keys().next() : undefined
    if (oldest && !oldest.done) memo.delete(oldest.value)
    memo.set(key, list)
  }
  return list
}

