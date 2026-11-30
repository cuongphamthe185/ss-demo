// Which file a mark wrapper shows (DESIGN-SPEC section 1), as a pure function
// both apps share and test without rendering:
// - light surface → the color file; dark surface → the dark file;
// - dark surface without a dark file → the color file on a white light tile
//   (the package would silently show the color file on the dark surface);
// - any color file shown on a dark surface sits on that tile;
// - no file for that type/variant (or an unknown entry) → the fallback badge.
import {
  getAirline,
  getAlliance,
  type Airline,
  type Alliance,
  type AllianceAssetType,
  type AssetType,
} from 'soaring-symbols'
import { brandColor, contrastRatio, hasAllianceAsset, hasAsset, type MarkVariant } from './airline'

export type MarkKind = 'airline' | 'alliance'
/** The background right behind the mark. */
export type Surface = 'light' | 'dark'

export interface MarkPlanInput {
  readonly kind: MarkKind
  /** IATA code / getAirline() query, or alliance name / slug. */
  readonly query: string
  /** Alliances only have `icon` and `logo`; other types are missing for them. */
  readonly type: AssetType | AllianceAssetType
  /** Explicit file; when omitted the surface decides (light → color, dark → dark). */
  readonly variant?: MarkVariant
  readonly surface: Surface
  /** Historical marks of that year (airlines only). */
  readonly since?: number
  /**
   * What a requested `mono` without a mono file becomes: the fallback badge
   * (`'missing'`, default) or the color file on a light tile (`'tile'`).
   */
  readonly noMono?: 'missing' | 'tile'
}

/**
 * Why the plan shows what it shows: the requested file (`'file'`), the color
 * file instead of a missing dark one (`'noDark'`) or mono one (`'noMono'`),
 * or nothing (`'missing'`: the fallback badge).
 */
export type MarkPlanReason = 'file' | 'noDark' | 'noMono' | 'missing'

export interface MarkPlan {
  /** The variant passed to the package component. */
  readonly variant: MarkVariant
  /** Show it on a white tile (the color file on a dark surface, or `noMono: 'tile'`). */
  readonly tile: boolean
  /** The catalog has no such entry or file: render the fallback badge. */
  readonly missing: boolean
  readonly reason: MarkPlanReason
  /** Short code for the fallback badge (markBadgeCode, or the query's first 3 letters). */
  readonly code: string
  readonly name: string
  /** `branding.primary_color` or the neutral grey (brandColor). */
  readonly brand: string
}

const ALLIANCE_CODES: Readonly<Record<string, string>> = {
  oneworld: 'OW',
  SkyTeam: 'ST',
  'Star Alliance': 'SA',
}

function initials(name: string): string {
  const words = name.split(/[\s-]+/).filter(Boolean)
  return (words.length > 1 ? words.map((w) => w[0]).join('') : name).slice(0, 3).toUpperCase()
}

const isAirline = (entry: Airline | Alliance): entry is Airline => 'iata' in entry

/** The fallback badge's code: an airline's IATA code; OW / ST / SA, else initials, for an alliance. */
export function markBadgeCode(entry: Airline | Alliance): string {
  return isAirline(entry) ? entry.iata : (ALLIANCE_CODES[entry.name] ?? initials(entry.name))
}

export function planMark({
  kind,
  query,
  type,
  variant,
  surface,
  since,
  noMono = 'missing',
}: MarkPlanInput): MarkPlan {
  const airline = kind === 'airline' ? getAirline(query) : undefined
  const alliance = kind === 'alliance' ? getAlliance(query) : undefined
  const entry = airline ?? alliance
  const base = {
    code: entry ? markBadgeCode(entry) : query.slice(0, 3).toUpperCase(),
    name: entry?.name ?? query,
    brand: brandColor(entry),
  }

  const exists = (v: MarkVariant): boolean =>
    airline
      ? hasAsset(airline, type as AssetType, v, since)
      : alliance
        ? hasAllianceAsset(alliance, type as AllianceAssetType, v)
        : false

  const wanted: MarkVariant = variant ?? (surface === 'dark' ? 'dark' : 'color')
  let shown = wanted
  let reason: MarkPlanReason = 'file'
  if (wanted === 'dark' && !exists('dark')) {
    shown = 'color'
    reason = 'noDark'
  } else if (wanted === 'mono' && noMono === 'tile' && !exists('mono')) {
    shown = 'color'
    reason = 'noMono'
  }
  if (!exists(shown)) return { ...base, variant: shown, tile: false, missing: true, reason: 'missing' }
  const tile = shown === 'color' && (surface === 'dark' || reason === 'noMono')
  return { ...base, variant: shown, tile, missing: false, reason }
}

/**
 * Text color of a fallback badge on white: the brand color when it passes AA
 * (4.5:1 against white), else `ink`.
 */
export function badgeTextColor(brandHex: string, inkHex: string): string {
  return contrastRatio(brandHex, '#ffffff') >= 4.5 ? brandHex : inkHex
}
