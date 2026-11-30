// Small display helpers on top of core (kept out of core/, which is shared verbatim).
import { dayNumber, zonedParts, type IsoDate, type UtcMs } from '../core'

const offsetFormats = new Map<string, Intl.DateTimeFormat>()

/** "UTC+7" / "UTC+0" for a time zone at an instant. */
export function utcOffsetLabel(utc: UtcMs, timeZone: string): string {
  let format = offsetFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'shortOffset' })
    offsetFormats.set(timeZone, format)
  }
  const name = format.formatToParts(utc).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const offset = name.replace(/^GMT/, '')
  return `UTC${offset || '+0'}`
}

/** Days between the local date of `utc` at `timeZone` and `from` (a HAN calendar date). */
export function dayOffsetFrom(from: IsoDate, utc: UtcMs, timeZone: string): number {
  return dayNumber(zonedParts(utc, timeZone).date) - dayNumber(from)
}

/** Promise that resolves after a random 400–600 ms (the date strip's pretend fetch). */
export function fakeLatency<T>(make: () => T, min = 400, max = 600): Promise<T> {
  const ms = min + Math.random() * (max - min)
  return new Promise((resolve) => setTimeout(() => resolve(make()), ms))
}
