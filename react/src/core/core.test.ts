import { describe, expect, it } from 'vitest'
import { getAirline, getAlliance, listAirlines, type Airline } from 'soaring-symbols'
import {
  addDays,
  airportShortName,
  badgeTextColor,
  BAND_KEYS,
  brandColor,
  compactFlightNumber,
  countryName,
  filterOptions,
  formatBand,
  formatList,
  formatNumber,
  formatPriceCompact,
  formatUsdAmount,
  itineraryTags,
  LONDON_AIRPORTS,
  markBadgeCode,
  matchesFilters,
  NEUTRAL_BRAND_COLOR,
  operatesOn,
  planMark,
  searchAirlines,
  stopsLabel,
  applyFilters,
  buildItineraries,
  buildItinerary,
  countActiveFilters,
  dayPrices,
  defaultFilters,
  defaultSearchDate,
  FLIGHTS,
  formatDate,
  formatDuration,
  formatPrice,
  formatTime,
  formatWeekdays,
  hasAsset,
  interpolate,
  messages,
  priceFor,
  readableTextOn,
  sortItineraries,
  summarize,
  t,
  tn,
  weekdayOf,
  weekWindow,
  zonedParts,
  zonedTimeToUtc,
  type Itinerary,
} from './index'

const REF = '2026-12-19' // a Saturday

// The plan's table: id → arrival airport, local arrival time, +days, total
const TABLE: Record<string, [string, string, number, string]> = {
  '01': ['LHR', '07:10', 0, '13h35'],
  '02': ['LHR', '05:10', 1, '17h50'],
  '03': ['LGW', '07:30', 1, '20h10'],
  '04': ['LHR', '11:30', 0, '18h05'],
  '05': ['STN', '13:20', 0, '19h55'],
  '06': ['LHR', '09:00', 1, '17h55'],
  '07': ['LGW', '10:10', 1, '19h05'],
  '08': ['LHR', '05:35', 1, '24h00'],
  '09': ['LHR', '22:00', 0, '17h55'],
  '10': ['LHR', '05:30', 1, '25h25'],
  '11': ['LHR', '19:40', 0, '16h05'],
  '12': ['LHR', '16:25', 1, '24h10'],
  '13': ['LHR', '06:20', 1, '17h35'],
  '14': ['LHR', '05:40', 1, '22h30'],
  '15': ['LGW', '06:55', 1, '24h35'],
  '16': ['LHR', '05:05', 1, '20h10'],
  '17': ['LHR', '07:00', 1, '25h45'],
  '18': ['LHR', '05:40', 1, '25h25'],
  '19': ['LHR', '17:10', 1, '24h35'],
  '20': ['LHR', '05:25', 1, '21h40'],
  '21': ['LHR', '08:55', 1, '16h30'],
  '22': ['LHR', '09:10', 1, '17h05'],
}

const IDS = Object.keys(TABLE).sort() // integer-like keys ('10'…) enumerate first
const hm = (min: number) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`
const all = buildItineraries(REF, { includeNonOperating: true })
const byId = (list: readonly Itinerary[], id: string) => list.find((i) => i.id === id)!

describe('data', () => {
  it('has the 22 itineraries of the plan, all flying on the reference Saturday', () => {
    expect(FLIGHTS.map((f) => f.id)).toEqual(IDS)
    expect(buildItineraries(REF)).toHaveLength(22)
  })

  it.each(Object.entries(TABLE))('itinerary %s arrives and lasts as in the table', (id, row) => {
    const [airport, time, dayOffset, total] = row
    const it = byId(all, id)
    const last = it.segments[it.segments.length - 1]
    expect(it.arrivalAirport.code).toBe(airport)
    expect(formatTime(it.arriveUtc, last.to.timeZone, 'en')).toBe(time)
    expect(it.dayOffset).toBe(dayOffset)
    expect(hm(it.totalMin)).toBe(total)
  })

  it('departs HAN at the stored local time (UTC+7)', () => {
    for (const f of FLIGHTS) {
      const it = byId(all, f.id)
      expect(it.departureAirport.code).toBe('HAN')
      expect(formatTime(it.departUtc, 'Asia/Ho_Chi_Minh', 'en')).toBe(f.departLocal)
      expect(zonedParts(it.departUtc, 'Asia/Ho_Chi_Minh').date).toBe(REF)
    }
  })

  it('chains segments and layovers consistently', () => {
    for (const f of FLIGHTS) {
      expect(f.layoverMin).toHaveLength(f.segments.length - 1)
      f.segments.slice(1).forEach((s, i) => expect(f.segments[i].to).toBe(s.from))
      const it = byId(all, f.id)
      it.layovers.forEach((l, i) => {
        expect(l.minutes).toBe(f.layoverMin[i])
        expect(l.minutes).toBeGreaterThanOrEqual(45)
        expect(l.airport.code).toBe(f.segments[i].to)
      })
      const sum = f.segments.reduce((s, x) => s + x.blockMin, 0) + f.layoverMin.reduce((s, x) => s + x, 0)
      expect(it.totalMin).toBe(sum)
      expect(it.stops).toBe(f.segments.length - 1)
    }
  })

  it('resolves every carrier and operating carrier in the catalog', () => {
    for (const f of FLIGHTS) {
      for (const s of f.segments) {
        expect(getAirline(s.carrier), s.carrier).toBeDefined()
        if (s.operatedBy) expect(getAirline(s.operatedBy), s.operatedBy).toBeDefined()
      }
    }
  })

  it('derives carriers, alliances, codeshare and layover flags', () => {
    expect(byId(all, '01').stops).toBe(0)
    expect(byId(all, '10').carriers).toEqual(['CX', 'BA'])
    expect(byId(all, '10').alliances).toEqual(['oneworld'])
    expect(byId(all, '22').alliances).toEqual(['SkyTeam', 'Star Alliance'])
    expect(byId(all, '04').allCarriersAllied).toBe(false) // Emirates
    const af = byId(all, '21')
    expect(af.codeshare).toBe(true)
    expect(af.segments[0].operatingCarrier).toBe('VN')
    expect(af.carriers).toEqual(['AF'])
    expect(af.operatingCarriers).toEqual(['VN', 'AF'])
    expect(af.layovers[0]).toMatchObject({ isHub: true, hubOf: 'AF', short: true })
    expect(byId(all, '09').layovers[0]).toMatchObject({ short: true, isHub: true, hubOf: 'CX' })
    expect(byId(all, '08').layovers[0]).toMatchObject({ long: true, short: false })
    expect(byId(all, '13').layovers[0].overnight).toBe(true)
    const br = byId(all, '17')
    expect(br.stops).toBe(2)
    expect(br.layovers.map((l) => [l.airport.code, l.isHub, l.short])).toEqual([
      ['TPE', true, false],
      ['BKK', false, true],
    ])
  })
})

describe('pricing', () => {
  it('applies the weekday factor and rounds VND to 10,000', () => {
    expect(weekdayOf(REF)).toBe(6)
    expect(priceFor(742, REF)).toEqual({ usd: 801, vnd: 20_840_000 }) // 742 × 1.08 = 801.36 → 20,835,360 ₫
    expect(priceFor(498, '2026-12-15')).toEqual({ usd: 463, vnd: 12_040_000 }) // Tue × 0.93
    expect(priceFor(100, '2026-12-17')).toEqual({ usd: 100, vnd: 2_600_000 }) // Thu × 1
  })
})

describe('filters, sorting, summary', () => {
  const list = buildItineraries(REF)

  it('summarizes: cheapest is China Southern, fastest is the Vietnam Airlines nonstop', () => {
    const s = summarize(list)
    expect(s.cheapest?.id).toBe('14')
    expect(s.cheapest?.price).toEqual(priceFor(498, REF))
    expect(s.cheapest?.carriers).toEqual(['CZ'])
    expect(s.fastest?.id).toBe('01')
    expect(s.fastest?.stops).toBe(0)
    expect(s.best).toBeDefined()
    expect(summarize([])).toEqual({ best: undefined, cheapest: undefined, fastest: undefined })
  })

  it('sorts by every key', () => {
    const asc = (xs: number[]) => xs.every((x, i) => i === 0 || xs[i - 1] <= x)
    expect(asc(sortItineraries(list, 'price').map((i) => i.price.usd))).toBe(true)
    expect(asc(sortItineraries(list, 'duration').map((i) => i.totalMin))).toBe(true)
    expect(asc(sortItineraries(list, 'departure').map((i) => i.departUtc))).toBe(true)
    expect(asc(sortItineraries(list, 'arrival').map((i) => i.arriveUtc))).toBe(true)
    const best = sortItineraries(list, 'best')
    const minP = Math.min(...list.map((i) => i.price.usd))
    const minD = Math.min(...list.map((i) => i.totalMin))
    const score = (i: Itinerary) => 0.55 * (i.price.usd / minP) + 0.45 * (i.totalMin / minD)
    expect(asc(best.map(score))).toBe(true)
    expect(list.map((i) => i.id)).toEqual(IDS) // input untouched
  })

  it('filters by each group', () => {
    const f = defaultFilters()
    expect(applyFilters(list, f)).toHaveLength(22)
    expect(countActiveFilters(f)).toBe(0)
    expect(applyFilters(list, { ...f, stops: [0] }).map((i) => i.id)).toEqual(['01'])
    expect(applyFilters(list, { ...f, stops: [2] }).map((i) => i.id)).toEqual(['17'])
    expect(applyFilters(list, { ...f, airlines: ['BA'] }).map((i) => i.id)).toEqual(['10'])
    expect(applyFilters(list, { ...f, airlines: ['VN'] }).map((i) => i.id)).toEqual(['01', '22'])
    expect(applyFilters(list, { ...f, arrivalAirports: ['STN'] }).map((i) => i.id)).toEqual(['05'])
    expect(applyFilters(list, { ...f, arrivalAirports: ['LGW'] }).map((i) => i.id)).toEqual(['03', '07', '15'])
    const oneworld = applyFilters(list, { ...f, alliances: ['oneworld'] }).map((i) => i.id)
    expect(oneworld).toEqual(['02', '03', '09', '10', '20'])
    const skyteam = applyFilters(list, { ...f, alliances: ['SkyTeam'] }).map((i) => i.id)
    expect(skyteam).toEqual(['01', '12', '15', '18', '21'])
    expect(
      applyFilters(list, { ...f, alliances: ['SkyTeam', 'Star Alliance'] }).map((i) => i.id),
    ).toContain('22')
    const night = applyFilters(list, { ...f, departBands: ['00-06'] }).map((i) => i.id)
    expect(night).toEqual(['01', '04', '05'])
    const cheap = applyFilters(list, { ...f, maxPriceUsd: 560 })
    expect(cheap.length).toBeGreaterThan(0)
    expect(cheap.every((i) => i.price.usd <= 560)).toBe(true)
    const short = applyFilters(list, { ...f, maxDurationMin: 17 * 60 })
    expect(short.map((i) => i.id)).toEqual(['01', '11', '21'])
    const combined = { ...f, stops: [1], maxDurationMin: 18 * 60 }
    expect(countActiveFilters(combined)).toBe(2)
    expect(applyFilters(list, { ...f, stops: [0], airlines: ['QR'] })).toEqual([])
  })

  it('drops the nonstop on a day Vietnam Airlines does not fly it', () => {
    const monday = '2026-12-21'
    expect(weekdayOf(monday)).toBe(1)
    const mon = buildItineraries(monday)
    expect(mon.some((i) => i.stops === 0)).toBe(false)
    expect(mon.some((i) => i.id === '01')).toBe(false)
    expect(summarize(mon).fastest?.id).not.toBe('01')
  })

  it('prices the 7-day strip by operating day', () => {
    const days = dayPrices(weekWindow(REF))
    expect(days.map((d) => d.date)).toEqual([
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
    ])
    for (const d of days) {
      const expected = buildItineraries(d.date)
      expect(d.count).toBe(expected.length)
      expect(d.min?.usd).toBe(Math.min(...expected.map((i) => i.price.usd)))
    }
    expect(days.filter((d) => d.cheapest)).toHaveLength(1)
    expect(weekdayOf(days.find((d) => d.cheapest)!.date)).toBe(2) // Tuesday factor 0.93
    const nonstopOnly = dayPrices(weekWindow(REF), { ...defaultFilters(), stops: [0] })
    expect(nonstopOnly.find((d) => d.date === '2026-12-21')?.min).toBeNull()
    expect(nonstopOnly.find((d) => d.date === '2026-12-19')?.min?.usd).toBe(801)
  })
})

describe('dates', () => {
  it('picks the first Saturday on or after today + 14 days', () => {
    expect(defaultSearchDate(new Date(2026, 10, 30))).toBe('2026-12-19') // Mon 30 Nov
    expect(defaultSearchDate(new Date(2026, 11, 5))).toBe('2026-12-19') // Sat 5 Dec
    expect(defaultSearchDate(new Date(2026, 11, 6))).toBe('2026-12-26')
    expect(weekdayOf(defaultSearchDate())).toBe(6)
    expect(weekWindow('2026-12-19')[0]).toBe('2026-12-16')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('converts wall times across DST', () => {
    // London is UTC+1 in summer, so 07:10 local is 06:10 UTC
    const utc = zonedTimeToUtc('2026-07-04', '07:10', 'Europe/London')
    expect(new Date(utc).toISOString()).toBe('2026-07-04T06:10:00.000Z')
    const summer = buildItinerary(FLIGHTS[0], '2026-07-04')
    expect(summer.totalMin).toBe(815)
    expect(formatTime(summer.arriveUtc, 'Europe/London', 'en')).toBe('08:10')
  })
})

describe('messages and format', () => {
  it('has the same keys in vi and en, none empty', () => {
    expect(Object.keys(messages.vi).sort()).toEqual(Object.keys(messages.en).sort())
    for (const dict of [messages.vi, messages.en]) {
      for (const [key, value] of Object.entries(dict)) expect(value.trim(), key).not.toBe('')
    }
  })

  it('keeps the same placeholders in both languages', () => {
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
    for (const key of Object.keys(messages.en) as (keyof typeof messages.en)[]) {
      expect(names(messages.vi[key]), key).toEqual(names(messages.en[key]))
    }
  })

  it('interpolates and pluralizes', () => {
    expect(interpolate('{a} and {b}', { a: 1 })).toBe('1 and {b}')
    expect(t('en', 'operatedBy', { airline: 'Vietnam Airlines' })).toBe('Operated by Vietnam Airlines')
    expect(tn('en', 'flights', 1)).toBe('1 flight')
    expect(tn('en', 'flights', 22)).toBe('22 flights')
    expect(tn('vi', 'flights', 1)).toBe('1 chuyến')
    expect(tn('en', 'stops', 2)).toBe('2 stops')
    expect(tn('en', 'flights', 1200)).toBe('1,200 flights')
  })

  it('formats prices, times, dates and durations per locale', () => {
    const p = priceFor(742, REF)
    expect(formatPrice(p, 'en')).toBe('$801')
    expect(formatPrice(p, 'vi').replace(/\s/g, ' ')).toBe('20.840.000 ₫')
    expect(formatDuration(815, 'en')).toBe('13h 35m')
    expect(formatDuration(815, 'vi')).toBe('13 giờ 35 phút')
    expect(formatDuration(1440, 'en')).toBe('24h')
    expect(formatDate(REF, 'en')).toBe('Sat 19 Dec')
    expect(formatDate(REF, 'vi')).toBe('Thứ 7, 19/12')
    const vn = byId(all, '01')
    expect(formatDate(vn.departUtc, 'en', 'short', 'Asia/Ho_Chi_Minh')).toBe('Sat 19 Dec')
    expect(formatDate(vn.departUtc, 'en', 'short', 'UTC')).toBe('Fri 18 Dec')
    expect(formatWeekdays([0, 2, 4, 6], 'en')).toBe('Tue, Thu, Sat and Sun')
    expect(formatWeekdays([0, 1, 2, 3, 4, 5, 6], 'vi')).toBe('hằng ngày')
  })
})

describe('airline helpers', () => {
  it('reads assets from the catalog', () => {
    expect(hasAsset('VN', 'icon', 'dark')).toBe(true)
    expect(hasAsset('EY', 'icon')).toBe(false)
    expect(hasAsset('NH', 'logo', 'dark')).toBe(false)
    expect(hasAsset('MU', 'icon', 'dark')).toBe(false)
    expect(hasAsset('CZ', 'tail', 'dark')).toBe(true)
    expect(hasAsset('KE', 'icon', 'color', 1984)).toBe(true)
    expect(hasAsset('ZZ', 'icon')).toBe(false)
  })

  it('picks readable text on brand colors', () => {
    expect(readableTextOn('#662046')).toBe('#ffffff') // Qatar
    expect(readableTextOn('#d99e09')).toBe('#000000') // Vietnam Airlines gold
  })
})

describe('summary, tags and the date strip in detail', () => {
  const dates = Array.from({ length: 21 }, (_, i) => addDays('2026-03-25', i * 17))

  it('summarizes exactly like the first item of each sort', () => {
    const f = defaultFilters()
    for (const date of dates) {
      const day = buildItineraries(date)
      const lists = [day, day.slice(0, 5), day.slice(7), applyFilters(day, { ...f, stops: [1] })]
      for (const list of lists) {
        const s = summarize(list)
        expect(s.best?.id).toBe(sortItineraries(list, 'best')[0]?.id)
        expect(s.cheapest?.id).toBe(sortItineraries(list, 'price')[0]?.id)
        expect(s.fastest?.id).toBe(sortItineraries(list, 'duration')[0]?.id)
      }
    }
  })

  it('tags a row with semantic flags', () => {
    const list = buildItineraries(REF)
    const s = summarize(list)
    expect(itineraryTags(byId(list, '14'), s)).toMatchObject({ cheapest: true, fastest: false })
    expect(itineraryTags(byId(list, '01'), s)).toEqual({
      best: s.best?.id === '01',
      cheapest: false,
      fastest: true,
      shortLayover: false,
      longLayover: false,
      overnight: false,
    })
    expect(itineraryTags(byId(list, '08'), s)).toMatchObject({ longLayover: true, shortLayover: false })
    expect(itineraryTags(byId(list, '13'), s).overnight).toBe(true)
    expect(itineraryTags(byId(list, '09'), s).shortLayover).toBe(true)
  })

  it('memoizes the itineraries of a date as one frozen array', () => {
    const a = buildItineraries(REF)
    expect(buildItineraries(REF)).toBe(a)
    expect(Object.isFrozen(a)).toBe(true)
    expect(buildItineraries(REF, { includeNonOperating: true })).not.toBe(a)
    expect(buildItineraries('2026-12-21')).not.toBe(a)
    // Sorting returns a copy, so the shared array stays in table order
    sortItineraries(a, 'price')
    expect(a.map((i) => i.id)).toEqual(IDS)
  })

  it('prices each day the same with and without building itineraries', () => {
    const f = defaultFilters()
    for (const date of dates) {
      const window = weekWindow(date)
      const fast = dayPrices(window)
      const full = dayPrices(window, f) // goes through buildItineraries + matchesFilters
      expect(fast).toEqual(full)
      fast.forEach((d) => {
        const built = buildItineraries(d.date).filter((it) => matchesFilters(it, f))
        expect(d.count).toBe(built.length)
        expect(d.count).toBe(FLIGHTS.filter((x) => operatesOn(x, d.date)).length)
        const first = built.reduce((a, b) => (b.price.usd < a.price.usd ? b : a))
        expect(d.min).toEqual(first.price)
      })
    }
  })

  it('places each day in the window: level and percent above the cheapest', () => {
    const days = dayPrices(weekWindow(REF))
    const usd = days.map((d) => d.min!.usd)
    const lo = Math.min(...usd)
    const hi = Math.max(...usd)
    for (const d of days) {
      expect(d.level).toBeCloseTo((d.min!.usd - lo) / (hi - lo))
      expect(d.level).toBeGreaterThanOrEqual(0)
      expect(d.level).toBeLessThanOrEqual(1)
      expect(d.cheapest).toBe(d.min!.usd === lo)
      expect(d.aboveCheapestPct === 0).toBe(d.cheapest)
      if (!d.cheapest) {
        expect(d.aboveCheapestPct).toBe(Math.max(1, Math.round((d.min!.usd / lo - 1) * 100)))
      }
    }
    expect(days.filter((d) => d.level === 1)).toHaveLength(1)
    // A day without flights (nonstop only, Monday)
    const nonstop = dayPrices(weekWindow(REF), { ...defaultFilters(), stops: [0] })
    const monday = nonstop.find((d) => d.date === '2026-12-21')!
    expect(monday).toMatchObject({ min: null, count: 0, cheapest: false, level: 0, aboveCheapestPct: null })
    // Every operating day the same price: level 0, every one cheapest
    const flat = dayPrices(['2026-12-15', '2026-12-22'], { ...defaultFilters(), stops: [0] })
    expect(flat.map((d) => [d.level, d.cheapest, d.aboveCheapestPct])).toEqual([
      [0, true, 0],
      [0, true, 0],
    ])
    expect(dayPrices([])).toEqual([])
  })

  it('offers the London airports in their fixed order', () => {
    const options = filterOptions(buildItineraries(REF))
    expect(options.arrivalAirports.map((o) => o.value)).toEqual([...LONDON_AIRPORTS])
  })
})

describe('display helpers', () => {
  it('formats the day style the same in every runtime', () => {
    expect(formatDate(REF, 'vi', 'day')).toBe('19/12')
    expect(formatDate(REF, 'en', 'day')).toBe('19 Dec')
    expect(formatDate('2027-01-05', 'vi', 'day')).toBe('05/01')
    expect(formatDate('2027-01-05', 'en', 'day')).toBe('5 Jan')
    const vn = byId(all, '01')
    expect(formatDate(vn.departUtc, 'vi', 'day', 'UTC')).toBe('18/12')
  })

  it('formats prices with or without the currency symbol', () => {
    const p = priceFor(742, REF)
    const plain = (s: string) => s.replace(/\s/g, ' ')
    expect(formatPrice(p, 'en', { symbol: false })).toBe('801')
    expect(plain(formatPrice(p, 'vi', { symbol: false }))).toBe('20.840.000')
    expect(formatPrice(p, 'vi', { symbol: false })).toBe(formatNumber(p.vnd, 'vi'))
    expect(plain(formatPriceCompact(p, 'vi'))).toMatch(/^20,8 \S+ ₫$/)
    const compact = plain(formatPriceCompact(p, 'vi', { symbol: false }))
    expect(compact).toBe(plain(formatPriceCompact(p, 'vi')).replace(/\s*₫$/, ''))
    expect(formatPriceCompact(p, 'en', { symbol: false })).toBe('801')
    expect(formatPriceCompact(p, 'en')).toBe('$801')
    expect(formatUsdAmount(600, 'en')).toBe('$600')
    expect(plain(formatUsdAmount(600, 'vi', { symbol: false }))).toBe('15.600.000')
  })

  it('caches Intl objects without changing their output', () => {
    expect(countryName('GB', 'en')).toBe('United Kingdom')
    expect(countryName('GB', 'en')).toBe('United Kingdom')
    expect(countryName('VN', 'vi')).toBe('Việt Nam')
    expect(formatList(['A', 'B', 'C'], 'en')).toBe('A, B and C')
    expect(formatList(['A', 'B'], 'vi')).toBe('A và B')
    expect(tn('vi', 'flights', 1200)).toBe('1.200 chuyến')
    expect(tn('en', 'flights', 1200)).toBe('1,200 flights')
  })

  it('shortens airport names', () => {
    expect(airportShortName('HAN', 'vi')).toBe('Nội Bài')
    expect(airportShortName('HAN', 'en')).toBe('Noi Bai')
    expect(airportShortName('LHR', 'vi')).toBe('Heathrow')
    expect(airportShortName('LHR', 'en')).toBe('Heathrow')
    expect(airportShortName('IST', 'en')).toBe('Istanbul')
    expect(airportShortName('FRA', 'vi')).toBe('Frankfurt')
    expect(airportShortName('HKG', 'vi')).toBe('Hồng Kông')
    expect(airportShortName('PEK', 'en')).toBe('Capital')
  })

  it('labels bands, flight numbers and stops', () => {
    expect(formatBand('00-06')).toBe('00–06')
    expect(t('en', BAND_KEYS['18-24'])).toBe('Evening')
    expect(compactFlightNumber('VN 55')).toBe('VN55')
    expect(compactFlightNumber(' TK  1979 ')).toBe('TK1979')
    expect(stopsLabel('en', 0)).toBe('Nonstop')
    expect(stopsLabel('en', 1)).toBe('1 stop')
    expect(stopsLabel('en', 2)).toBe('2 stops')
    expect(stopsLabel('vi', 2)).toBe('2 điểm dừng')
  })

  it('has the new keys and none of the removed ones', () => {
    const added = ['reset', 'labSpecimens', 'priceLegend', 'vsCheapest', 'noteFallback', 'noteLightTile', 'noteNoMono']
    for (const key of added) {
      expect(messages.en, key).toHaveProperty(key)
      expect(messages.vi, key).toHaveProperty(key)
    }
    expect(t('en', 'vsCheapest', { pct: 12 })).toBe('12% above the cheapest day')
    expect(t('vi', 'vsCheapest', { pct: 12 })).toBe('đắt hơn ngày rẻ nhất 12%')
    for (const key of ['activeFilters_one', 'routeChip', 'website', 'tagNonstop', 'stopsAny']) {
      expect(messages.en, key).not.toHaveProperty(key)
      expect(messages.vi, key).not.toHaveProperty(key)
    }
  })
})

describe('airline search', () => {
  it('matches name, codes and slug case-insensitively, in catalog order', () => {
    expect(searchAirlines('')).toEqual([])
    expect(searchAirlines('   ')).toEqual([])
    expect(searchAirlines('vn').map((a) => a.iata)).toContain('VN')
    expect(searchAirlines('HVN').map((a) => a.iata)).toEqual(['VN'])
    expect(searchAirlines('  Vietnam ').map((a) => a.iata)).toContain('VN')
    expect(searchAirlines('vietnam-airlines').map((a) => a.iata)).toContain('VN')
    expect(searchAirlines('air', 5)).toHaveLength(5)
    expect(searchAirlines('air', 0)).toEqual([])
    const catalog = listAirlines()
    const order = searchAirlines('air').map((a) => catalog.findIndex((c) => c.slug === a.slug))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('finds an airline by an alias its name does not contain', () => {
    const notInName = (a: Airline) =>
      a.aliases?.find((x) => !a.name.toLowerCase().includes(x.name.toLowerCase()))
    const withAlias = listAirlines().find(notInName)
    expect(withAlias).toBeDefined()
    const alias = notInName(withAlias!)!
    expect(searchAirlines(alias.name.toUpperCase()).map((a) => a.slug)).toContain(withAlias!.slug)
  })
})

describe('mark plan', () => {
  type Input = Parameters<typeof planMark>[0]
  const airline = (query: string, rest: Partial<Input> = {}) =>
    planMark({ kind: 'airline', query, type: 'icon', surface: 'light', ...rest })
  const alliance = (query: string, rest: Partial<Input> = {}) =>
    planMark({ kind: 'alliance', query, type: 'icon', surface: 'dark', ...rest })

  it('follows the surface: color on light, dark on dark', () => {
    expect(airline('VN')).toMatchObject({ variant: 'color', tile: false, missing: false, reason: 'file' })
    expect(airline('VN', { surface: 'dark' })).toMatchObject({ variant: 'dark', tile: false, reason: 'file' })
    expect(airline('VN')).toMatchObject({ code: 'VN', name: 'Vietnam Airlines', brand: brandColor('VN') })
  })

  it('puts the color file on a light tile when there is no dark file', () => {
    expect(airline('MU', { surface: 'dark' })).toMatchObject({
      variant: 'color',
      tile: true,
      missing: false,
      reason: 'noDark',
    })
    // Asked for dark on a light surface: the color file, no tile needed
    expect(airline('MU', { variant: 'dark' })).toMatchObject({ variant: 'color', tile: false, reason: 'noDark' })
    // Any color file on a dark surface sits on the tile
    expect(airline('VN', { variant: 'color', surface: 'dark' })).toMatchObject({
      variant: 'color',
      tile: true,
      reason: 'file',
    })
    expect(airline('VN', { variant: 'mono', surface: 'dark' })).toMatchObject({ variant: 'mono', tile: false })
  })

  it('handles a missing mono file as asked', () => {
    expect(hasAsset('MU', 'icon', 'mono')).toBe(false)
    expect(airline('MU', { variant: 'mono' })).toMatchObject({ missing: true, reason: 'missing', tile: false })
    expect(airline('MU', { variant: 'mono', noMono: 'tile' })).toMatchObject({
      variant: 'color',
      tile: true,
      missing: false,
      reason: 'noMono',
    })
  })

  it('falls back to the badge for a missing file or entry', () => {
    expect(airline('EY')).toMatchObject({ missing: true, reason: 'missing', code: 'EY', name: 'Etihad Airways' })
    expect(airline('EY', { surface: 'dark' })).toMatchObject({ missing: true, tile: false })
    expect(airline('ZZ', { surface: 'dark' })).toMatchObject({
      missing: true,
      code: 'ZZ',
      name: 'ZZ',
      brand: NEUTRAL_BRAND_COLOR,
    })
  })

  it('honors since', () => {
    expect(airline('KE', { since: 1984 })).toMatchObject({ missing: false, variant: 'color' })
    expect(airline('KE', { since: 1900 })).toMatchObject({ missing: true })
  })

  it('plans alliance marks too', () => {
    expect(alliance('oneworld')).toMatchObject({ variant: 'color', tile: true, reason: 'noDark', code: 'OW' })
    expect(alliance('SkyTeam')).toMatchObject({ variant: 'dark', tile: false, code: 'ST' })
    expect(alliance('star-alliance')).toMatchObject({ variant: 'dark', code: 'SA', name: 'Star Alliance' })
    expect(alliance('SkyTeam', { type: 'tail' as Input['type'] })).toMatchObject({ missing: true })
    expect(alliance('Nowhere Alliance')).toMatchObject({ missing: true, code: 'NOW', brand: NEUTRAL_BRAND_COLOR })
    expect(alliance('oneworld').brand).toBe(getAlliance('oneworld')?.branding?.primary_color)
  })

  it('codes and colors the fallback badge', () => {
    expect(markBadgeCode(getAirline('VN')!)).toBe('VN')
    expect(markBadgeCode(getAlliance('oneworld')!)).toBe('OW')
    expect(markBadgeCode(getAlliance('SkyTeam')!)).toBe('ST')
    expect(markBadgeCode(getAlliance('Star Alliance')!)).toBe('SA')
    expect(markBadgeCode(getAlliance('U-FLY Alliance')!)).toBe('UFA')
    expect(markBadgeCode(getAlliance('Value Alliance')!)).toBe('VA')
    expect(badgeTextColor('#662046', '#1e293b')).toBe('#662046') // Qatar passes AA on white
    expect(badgeTextColor('#d99e09', '#2a1a12')).toBe('#2a1a12') // Vietnam Airlines gold does not
  })
})
