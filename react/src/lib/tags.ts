import { itineraryTags, type Itinerary, type MessageKey, type Summary } from '../core'

export type TagTone = 'accent' | 'ok' | 'warn' | 'muted'

export interface RowTag {
  readonly key: MessageKey
  readonly tone: TagTone
}

/**
 * The tags of a row (from core itineraryTags): summary winners first, then
 * layover flags (a short layover can show next to an overnight or long one;
 * overnight wins over long), then codeshare.
 */
export function rowTags(it: Itinerary, summary: Summary): RowTag[] {
  const f = itineraryTags(it, summary)
  const tags: RowTag[] = []
  if (f.best) tags.push({ key: 'tagBest', tone: 'accent' })
  if (f.cheapest) tags.push({ key: 'tagCheapest', tone: 'ok' })
  if (f.fastest) tags.push({ key: 'tagFastest', tone: 'warn' })
  if (f.shortLayover) tags.push({ key: 'tagShortLayover', tone: 'warn' })
  if (f.overnight) tags.push({ key: 'tagOvernight', tone: 'muted' })
  else if (f.longLayover) tags.push({ key: 'tagLongLayover', tone: 'muted' })
  if (it.codeshare) tags.push({ key: 'tagCodeshare', tone: 'muted' })
  return tags
}

/** rowTags() of every itinerary of a list, by id. */
export function tagsById(list: readonly Itinerary[], summary: Summary): ReadonlyMap<string, readonly RowTag[]> {
  return new Map(list.map((it) => [it.id, rowTags(it, summary)]))
}
