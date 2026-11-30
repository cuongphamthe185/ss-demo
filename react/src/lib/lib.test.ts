import { describe, expect, it } from 'vitest'
import { defaultFilters } from '../core'
import { filtersReducer, isIncluded, toggleIncluded } from './filters-reducer'
import { rowTags, tagsById } from './tags'

describe('filtersReducer', () => {
  const all = ['VN', 'QR', 'TK']

  it('treats an empty checklist as all ticked', () => {
    expect(isIncluded([], 'VN')).toBe(true)
    expect(isIncluded(['QR'], 'VN')).toBe(false)
  })

  it('unticks one value out of all, and goes back to empty when all are ticked again', () => {
    const once = toggleIncluded([], 'VN', all)
    expect(once).toEqual(['QR', 'TK'])
    expect(toggleIncluded(once, 'VN', all)).toEqual([])
  })

  it('never unticks the last ticked value', () => {
    expect(toggleIncluded(['QR'], 'QR', all)).toEqual(['QR'])
  })

  it('toggles chips and resets', () => {
    let f = filtersReducer(defaultFilters(), { type: 'alliance', value: 'SkyTeam' })
    f = filtersReducer(f, { type: 'band', value: '18-24' })
    f = filtersReducer(f, { type: 'maxPrice', value: 600 })
    expect(f.alliances).toEqual(['SkyTeam'])
    expect(f.departBands).toEqual(['18-24'])
    expect(f.maxPriceUsd).toBe(600)
    expect(filtersReducer(f, { type: 'reset' })).toEqual(defaultFilters())
  })
})

describe('rowTags', () => {
  it('puts the summary winners first', async () => {
    const { buildItineraries, summarize } = await import('../core')
    const list = buildItineraries('2026-12-19')
    const summary = summarize(list)
    expect(rowTags(summary.best!, summary)[0].key).toBe('tagBest')
    expect(rowTags(summary.cheapest!, summary).map((t) => t.key)).toContain('tagCheapest')
  })

  it('keeps a short layover tag next to an overnight or long one, and maps every row by id', async () => {
    const { buildItineraries, summarize } = await import('../core')
    const list = buildItineraries('2026-12-19')
    const byId = tagsById(list, summarize(list))
    expect(byId.size).toBe(list.length)
    for (const it of list) {
      const keys = byId.get(it.id)!.map((t) => t.key)
      expect(keys.includes('tagShortLayover')).toBe(it.layovers.some((l) => l.short))
      expect(keys.includes('tagOvernight') && keys.includes('tagLongLayover')).toBe(false)
    }
  })
})
