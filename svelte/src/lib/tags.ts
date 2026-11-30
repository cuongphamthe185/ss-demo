// The tags on a ticket: best / cheapest / fastest of the day, then one layover
// flag (core itineraryTags; this app's precedence: overnight > short > long).
import { itineraryTags, type Itinerary, type MessageKey, type Summary } from '../core'

export interface Tag {
  readonly key: MessageKey
  readonly tone: 'accent' | 'ok' | 'warn'
}

export function ticketTags(it: Itinerary, summary: Summary, max = 2): Tag[] {
  const flags = itineraryTags(it, summary)
  const tags: Tag[] = []
  if (flags.best) tags.push({ key: 'summaryBest', tone: 'accent' })
  if (flags.cheapest) tags.push({ key: 'summaryCheapest', tone: 'ok' })
  if (flags.fastest) tags.push({ key: 'summaryFastest', tone: 'accent' })
  if (flags.overnight) tags.push({ key: 'flagOvernight', tone: 'warn' })
  else if (flags.shortLayover) tags.push({ key: 'flagShort', tone: 'warn' })
  else if (flags.longLayover) tags.push({ key: 'flagLong', tone: 'warn' })
  return tags.slice(0, max)
}
