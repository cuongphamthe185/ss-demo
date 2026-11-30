// Thin helpers over the soaring-symbols catalog (no framework code).
import {
  getAirline,
  getAlliance,
  listAirlines,
  type Airline,
  type Alliance,
  type AllianceAssetType,
  type AssetType,
} from 'soaring-symbols'

export type MarkVariant = 'color' | 'mono' | 'dark'

/** Color used when an airline or alliance has no `branding.primary_color`. */
export const NEUTRAL_BRAND_COLOR = '#64748b'

/** The catalog entry of an IATA code (or any getAirline() query); throws when unknown. */
export function airlineOf(query: string): Airline {
  const found = getAirline(query)
  if (!found) throw new Error(`Unknown airline ${query}`)
  return found
}

export function airlineName(query: string): string {
  return getAirline(query)?.name ?? query
}

/**
 * `branding.primary_color` of an airline (entry or getAirline() query) or an
 * alliance entry; `NEUTRAL_BRAND_COLOR` when it has none or is unknown.
 */
export function brandColor(entry: Airline | Alliance | string | undefined): string {
  const found = typeof entry === 'string' ? getAirline(entry) : entry
  return found?.branding?.primary_color ?? NEUTRAL_BRAND_COLOR
}

function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two hex colors. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** `#ffffff` or `#000000`, whichever reads better on `background`. */
export function readableTextOn(background: string): '#ffffff' | '#000000' {
  return contrastRatio(background, '#ffffff') >= contrastRatio(background, '#000000')
    ? '#ffffff'
    : '#000000'
}

/**
 * Whether the catalog ships that file: `<type>.svg` (color), `-mono.svg` or
 * `-dark.svg`. The components fall back silently for a missing `dark`
 * (to color), so check this before relying on a dark file.
 */
export function hasAsset(
  airline: Airline | string,
  type: AssetType,
  variant: MarkVariant = 'color',
  since?: number,
): boolean {
  const entry = typeof airline === 'string' ? getAirline(airline) : airline
  if (!entry) return false
  const assets =
    since === undefined ? entry.assets : entry.history?.find((h) => h.since === since)?.assets
  return assets?.[type]?.[variant] === true
}

export function hasAllianceAsset(
  alliance: Alliance | string,
  type: AllianceAssetType,
  variant: MarkVariant = 'color',
): boolean {
  const entry = typeof alliance === 'string' ? getAlliance(alliance) : alliance
  return entry?.assets[type]?.[variant] === true
}

/** The alliance of an airline (IATA code or entry), if it is a member. */
export function allianceOf(airline: Airline | string): Alliance | undefined {
  const entry = typeof airline === 'string' ? getAirline(airline) : airline
  return entry?.alliance ? getAlliance(entry.alliance) : undefined
}

/** The hubs of an airline (IATA codes), empty when unknown. */
export function hubsOf(airline: string): readonly string[] {
  return getAirline(airline)?.hubs ?? []
}

let catalog: readonly Airline[] | undefined

/**
 * Airlines of the whole catalog matching a search box (case-insensitive,
 * trimmed): name, alias name or slug containing the query, IATA or ICAO code
 * equal to it. Catalog order, at most `limit`; empty for a blank query.
 */
export function searchAirlines(query: string, limit = Infinity): Airline[] {
  const q = query.trim().toLowerCase()
  if (!q || limit <= 0) return []
  catalog ??= listAirlines()
  const found: Airline[] = []
  for (const a of catalog) {
    if (
      a.name.toLowerCase().includes(q) ||
      a.iata?.toLowerCase() === q ||
      a.icao?.toLowerCase() === q ||
      a.slug.includes(q) ||
      a.aliases?.some((x) => x.name.toLowerCase().includes(q) || x.slug?.includes(q))
    ) {
      found.push(a)
      if (found.length >= limit) break
    }
  }
  return found
}
