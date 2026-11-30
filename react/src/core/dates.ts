// Calendar and time-zone helpers. Instants are UTC epoch ms; a calendar date
// is `YYYY-MM-DD`; local wall times come from Intl with each airport's IANA
// time zone, so DST (London, Paris, Frankfurt) is handled by the runtime.
import type { IsoDate, UtcMs, Weekday } from './types'

const DAY_MS = 86_400_000

const pad = (n: number) => String(n).padStart(2, '0')

export function parseIsoDate(date: IsoDate): { year: number; month: number; day: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!m) throw new Error(`Invalid date "${date}", expected YYYY-MM-DD`)
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) }
}

/** Days since 1970-01-01 of a calendar date (for differences between dates). */
export function dayNumber(date: IsoDate): number {
  const { year, month, day } = parseIsoDate(date)
  return Date.UTC(year, month - 1, day) / DAY_MS
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const d = new Date((dayNumber(date) + days) * DAY_MS)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

export function weekdayOf(date: IsoDate): Weekday {
  return new Date(dayNumber(date) * DAY_MS).getUTCDay() as Weekday
}

/** The calendar date of a `Date` in the runtime's own time zone. */
export function toIsoDate(d: Date): IsoDate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export interface ZonedParts {
  readonly date: IsoDate
  readonly hour: number
  readonly minute: number
}

const partFormatters = new Map<string, Intl.DateTimeFormat>()

/** Local calendar date and wall time of an instant in an IANA time zone. */
export function zonedParts(utc: UtcMs, timeZone: string): ZonedParts {
  let fmt = partFormatters.get(timeZone)
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
    partFormatters.set(timeZone, fmt)
  }
  let year = 0
  let month = 0
  let day = 0
  let hour = 0
  let minute = 0
  for (const p of fmt.formatToParts(utc)) {
    if (p.type === 'year') year = Number(p.value)
    else if (p.type === 'month') month = Number(p.value)
    else if (p.type === 'day') day = Number(p.value)
    else if (p.type === 'hour') hour = Number(p.value)
    else if (p.type === 'minute') minute = Number(p.value)
  }
  return { date: `${year}-${pad(month)}-${pad(day)}`, hour: hour % 24, minute }
}

/** Minutes the zone is ahead of UTC at that instant. */
function offsetMin(utc: UtcMs, timeZone: string): number {
  const p = zonedParts(utc, timeZone)
  const { year, month, day } = parseIsoDate(p.date)
  const asUtc = Date.UTC(year, month - 1, day, p.hour, p.minute)
  return Math.round((asUtc - Math.floor(utc / 60_000) * 60_000) / 60_000)
}

/** The UTC instant of a wall time ("HH:MM") on a date in an IANA time zone. */
export function zonedTimeToUtc(date: IsoDate, time: string, timeZone: string): UtcMs {
  const m = /^(\d{2}):(\d{2})$/.exec(time)
  if (!m) throw new Error(`Invalid time "${time}", expected HH:MM`)
  const { year, month, day } = parseIsoDate(date)
  const wall = Date.UTC(year, month - 1, day, Number(m[1]), Number(m[2]))
  // Two passes settle the offset across a DST change
  let utc = wall - offsetMin(wall, timeZone) * 60_000
  utc = wall - offsetMin(utc, timeZone) * 60_000
  return utc
}

/**
 * The default search date: the first Saturday on or after today + 14 days
 * (today in the runtime's time zone).
 */
export function defaultSearchDate(today: Date = new Date()): IsoDate {
  const start = addDays(toIsoDate(today), 14)
  const wd = weekdayOf(start)
  return addDays(start, (6 - wd + 7) % 7)
}

/** The 7-day strip around a date: 3 days before, the date, 3 days after. */
export function weekWindow(center: IsoDate): IsoDate[] {
  return [-3, -2, -1, 0, 1, 2, 3].map((d) => addDays(center, d))
}
