// The only place the UI renders @soaring-symbols/react (DESIGN-SPEC section 1):
// - light surface → color file; dark surface → dark file, or the color file
//   on a white tile when the mark has no dark one;
// - missing entry or file → fallback badge (code, brand-color border);
// - CDN error (onError) → the same badge (the package's `fallback` only
//   covers files missing from the catalog);
// - baseUrl from VITE_MARKS_BASE_URL unless given.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { AirlineLogo, AllianceLogo } from '@soaring-symbols/react'
import type { AllianceAssetType, AssetType } from 'soaring-symbols'
import { MARKS_BASE_URL } from '../app-config'
import { badgeTextColor, planMark, type MarkKind, type MarkVariant, type Surface } from '../core'
import { useTheme } from '../theme/theme-context'
import styles from './Mark.module.css'

interface CommonProps {
  /** Explicit file; omitted = follow the surface (theme). */
  variant?: MarkVariant
  /** Pixels or any CSS length; default 24. */
  size?: number | string
  /** With `variant="mono"`: the color to paint it in. */
  color?: string
  since?: number
  baseUrl?: string
  /** The background behind the mark; defaults to the theme. */
  surface?: Surface
  /** Replaces the fallback badge (missing file or load error). */
  fallback?: ReactNode
  /** `""` when the name is written next to the mark. */
  alt?: string
  className?: string
}

interface AirlineMarkProps extends CommonProps {
  airline: string
  type?: AssetType
}

interface AllianceMarkProps extends CommonProps {
  alliance: string
  type?: AllianceAssetType
}

const TILE_PADDING = 3
/** Badge text when the brand color fails AA on white. */
const BADGE_INK = '#1e293b'

function cssLength(size: number | string): string {
  return typeof size === 'number' ? `${size}px` : size
}

/** The mark's own size inside the white tile, so the tile keeps the outer size. */
function innerSize(size: number | string): number | string {
  return typeof size === 'number' ? size - TILE_PADDING * 2 : `calc(${size} - ${TILE_PADDING * 2}px)`
}

function FallbackBadge({
  code,
  brand,
  name,
  size = 24,
  alt,
  className,
}: {
  code: string
  brand: string
  name: string
  size?: number | string
  alt?: string
  className?: string
}) {
  const length = cssLength(size)
  const style: CSSProperties = {
    width: length,
    height: length,
    borderColor: brand,
    color: badgeTextColor(brand, BADGE_INK),
    fontSize: typeof size === 'number' ? `${Math.max(7, Math.round(size * 0.36))}px` : `calc(${length} * 0.36)`,
  }
  const label = alt ?? name
  return (
    <span
      className={[styles.badge, className].filter(Boolean).join(' ')}
      style={style}
      {...(label === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      data-mark="fallback"
    >
      {code}
    </span>
  )
}

function MarkView({
  kind,
  query,
  type,
  variant,
  size = 24,
  color,
  since,
  baseUrl,
  surface,
  fallback,
  alt,
  className,
}: CommonProps & { kind: MarkKind; query: string; type: AssetType | AllianceAssetType }) {
  const { theme } = useTheme()
  const plan = planMark({ kind, query, type, variant, surface: surface ?? theme, since })
  const resolvedBaseUrl = baseUrl ?? MARKS_BASE_URL
  const key = [kind, query, type, plan.variant, since, resolvedBaseUrl, color].join('|')
  const [failedKey, setFailedKey] = useState<string | null>(null)

  const badge = fallback ?? (
    <FallbackBadge
      code={plan.code}
      brand={plan.brand}
      name={plan.name}
      size={size}
      alt={alt}
      className={className}
    />
  )
  if (plan.missing || failedKey === key) return badge

  const markSize = plan.tile ? innerSize(size) : size
  const common = {
    variant: plan.variant,
    size: markSize,
    since,
    baseUrl: resolvedBaseUrl,
    color: plan.variant === 'mono' ? color : undefined,
    fallback: badge,
    // An explicit `alt: undefined` would override the package's default alt (the airline's name)
    ...(alt === undefined ? {} : { alt }),
    className: plan.tile ? undefined : className,
    onError: () => setFailedKey(key),
    'data-mark': plan.tile ? 'tile' : plan.variant,
  }
  const mark =
    kind === 'airline' ? (
      <AirlineLogo airline={query} type={type as AssetType} {...common} />
    ) : (
      <AllianceLogo alliance={query} type={type as AllianceAssetType} {...common} />
    )
  if (!plan.tile) return mark
  const length = cssLength(size)
  return (
    <span
      className={[styles.tile, className].filter(Boolean).join(' ')}
      style={{ width: length, height: length, padding: TILE_PADDING }}
    >
      {mark}
    </span>
  )
}

export function AirlineMark({ airline, type = 'icon', ...props }: AirlineMarkProps) {
  return <MarkView kind="airline" query={airline} type={type} {...props} />
}

export function AllianceMark({ alliance, type = 'icon', ...props }: AllianceMarkProps) {
  return <MarkView kind="alliance" query={alliance} type={type} {...props} />
}
