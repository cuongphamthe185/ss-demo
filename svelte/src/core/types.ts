// Shared types of the demo's pure logic. This folder is identical in the
// React and Svelte apps (checked with `diff -r`), so nothing here may import
// a framework.
import type { AllianceName } from 'soaring-symbols'

export type Locale = 'vi' | 'en'
export type Theme = 'light' | 'dark'

/** A calendar date as `YYYY-MM-DD` (the departure date, local to HAN). */
export type IsoDate = string

/** Epoch milliseconds (UTC instant). */
export type UtcMs = number

/** Day of week as `Date#getDay()`: 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Airport {
  /** IATA code, e.g. "LHR". */
  readonly code: string
  readonly city: Readonly<Record<Locale, string>>
  readonly name: Readonly<Record<Locale, string>>
  /** ISO 3166-1 alpha-2 country code. */
  readonly country: string
  /** IANA time zone, used by every time shown for this airport. */
  readonly timeZone: string
  readonly lat: number
  readonly lon: number
}

/** Checked baggage per adult: pieces × kg (piece concept) or total kg (weight concept). */
export interface Baggage {
  /** Number of checked pieces; `null` for the weight concept. */
  readonly pieces: number | null
  /** Kg per piece (piece concept) or total kg (weight concept). */
  readonly kg: number
  readonly cabinKg: number
}

/** One flight of an itinerary as stored in `flights.ts`. */
export interface SegmentData {
  /** Marketing carrier, IATA code (resolves with `getAirline`). */
  readonly carrier: string
  /** Flight number without the carrier, e.g. "55". */
  readonly number: string
  readonly from: string
  readonly to: string
  /** Gate-to-gate minutes. */
  readonly blockMin: number
  readonly aircraft: string
  /** Operating carrier when it differs from `carrier` (codeshare). */
  readonly operatedBy?: string
}

/** One itinerary as stored in `flights.ts`; times are derived in `itinerary.ts`. */
export interface ItineraryData {
  /** Stable id, "01" … "22" (the row of the plan's table). */
  readonly id: string
  /** Departure from HAN, local time "HH:MM". */
  readonly departLocal: string
  readonly segments: readonly SegmentData[]
  /** Minutes on the ground between segment i and i + 1 (length = segments − 1). */
  readonly layoverMin: readonly number[]
  /** Base fare per adult in USD before the weekday factor. */
  readonly priceUsd: number
  /** Weekdays (of the HAN departure date) it operates. */
  readonly operatingDays: readonly Weekday[]
  readonly baggage: Baggage
}

export interface Price {
  readonly usd: number
  readonly vnd: number
}

export interface Segment {
  readonly carrier: string
  /** e.g. "VN 55". */
  readonly flightNumber: string
  /** Operating carrier: `operatedBy` or `carrier`. */
  readonly operatingCarrier: string
  readonly codeshare: boolean
  readonly from: Airport
  readonly to: Airport
  readonly departUtc: UtcMs
  readonly arriveUtc: UtcMs
  readonly blockMin: number
  readonly aircraft: string
}

export interface Layover {
  readonly airport: Airport
  readonly arriveUtc: UtcMs
  readonly departUtc: UtcMs
  readonly minutes: number
  /** The airport is a hub of the inbound or outbound operating carrier. */
  readonly isHub: boolean
  /** IATA code of the carrier whose hub it is (inbound first), if any. */
  readonly hubOf?: string
  /** < 100 minutes. */
  readonly short: boolean
  /** > 6 hours. */
  readonly long: boolean
  /** Spans local midnight at the connecting airport and lasts ≥ 3 hours. */
  readonly overnight: boolean
}

export type DepartBand = '00-06' | '06-12' | '12-18' | '18-24'

export interface Itinerary {
  readonly id: string
  /** HAN-local departure date it was built for. */
  readonly date: IsoDate
  readonly segments: readonly Segment[]
  readonly layovers: readonly Layover[]
  readonly departUtc: UtcMs
  readonly arriveUtc: UtcMs
  readonly departureAirport: Airport
  readonly arrivalAirport: Airport
  /** Arrival local date (arrival airport) minus departure local date, in days. */
  readonly dayOffset: number
  readonly totalMin: number
  readonly stops: number
  /** Distinct marketing carriers, in flying order. */
  readonly carriers: readonly string[]
  /** Distinct operating carriers, in flying order. */
  readonly operatingCarriers: readonly string[]
  /** Distinct alliances of the marketing carriers; carriers without one add nothing. */
  readonly alliances: readonly AllianceName[]
  /** Every marketing carrier has an alliance (needed to match an alliance filter). */
  readonly allCarriersAllied: boolean
  readonly codeshare: boolean
  readonly departBand: DepartBand
  readonly price: Price
  readonly operatingDays: readonly Weekday[]
  readonly baggage: Baggage
}

export type SortKey = 'best' | 'price' | 'duration' | 'departure' | 'arrival'

export interface Filters {
  /** Allowed stop counts; empty = any. */
  readonly stops: readonly number[]
  /** IATA codes; empty = any. Matches when any marketing carrier is selected. */
  readonly airlines: readonly string[]
  /** Empty = any. Matches when every marketing carrier belongs to a selected alliance. */
  readonly alliances: readonly AllianceName[]
  /** Arrival airport codes (LHR / LGW / STN); empty = any. */
  readonly arrivalAirports: readonly string[]
  /** HAN departure time bands; empty = any. */
  readonly departBands: readonly DepartBand[]
  /** Inclusive, in USD (after the weekday factor); `null` = no limit. */
  readonly maxPriceUsd: number | null
  /** Inclusive, total minutes; `null` = no limit. */
  readonly maxDurationMin: number | null
}

export interface Summary {
  readonly best?: Itinerary
  readonly cheapest?: Itinerary
  readonly fastest?: Itinerary
}

export interface DayPrice {
  readonly date: IsoDate
  /** Lowest price of the itineraries operating that day; `null` when none. */
  readonly min: Price | null
  readonly count: number
  /** The lowest `min` of the window, compared exactly in USD (ties: every one of them). */
  readonly cheapest: boolean
  /**
   * Where `min` sits between the window's lowest and highest day, 0–1 (USD);
   * 0 for the cheapest day, when every day costs the same, or without flights.
   */
  readonly level: number
  /**
   * How much dearer than the cheapest day, in whole percent (USD), or `null`
   * without flights. 0 exactly when `cheapest`; a dearer day that would round
   * to 0 shows 1.
   */
  readonly aboveCheapestPct: number | null
}
