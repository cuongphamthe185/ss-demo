// Cached promises with a fake network delay, read with React's use(). The
// same key always returns the same promise, so a component can suspend on it
// and resume without refetching.
import { buildItineraries, dayPrices, type DayPrice, type IsoDate, type Itinerary } from '../core'

const cache = new Map<string, Promise<unknown>>()

/** 400–600 ms, like a real fare search (0 in tests). */
function fakeDelay(): number {
  return import.meta.env.MODE === 'test' ? 0 : 400 + Math.round(Math.random() * 200)
}

function cached<T>(key: string, compute: () => T): Promise<T> {
  let promise = cache.get(key) as Promise<T> | undefined
  if (!promise) {
    promise = new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(compute())
        } catch (error) {
          reject(error)
        }
      }, fakeDelay())
    })
    cache.set(key, promise)
  }
  return promise
}

/** The itineraries departing HAN on `date`. */
export function loadItineraries(date: IsoDate): Promise<readonly Itinerary[]> {
  return cached(`itineraries:${date}`, () => buildItineraries(date))
}

/** Lowest fare per day of the strip (all itineraries, filters aside). */
export function loadDayPrices(dates: readonly IsoDate[]): Promise<readonly DayPrice[]> {
  return cached(`days:${dates.join(',')}`, () => dayPrices(dates))
}
