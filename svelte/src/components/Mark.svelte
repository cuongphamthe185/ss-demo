<!--
  Every airline and alliance mark in the app goes through this wrapper
  (DESIGN-SPEC §1). Which file it shows comes from core `planMark`:
  - light surface → the color file;
  - dark surface and the mark has a dark file → `variant="dark"`;
  - dark surface without one (MU, CI, NH, oneworld…) → the color file in a
    white "light tile" (the radius is on the tile, never on the <img>);
  - no file for that type/variant (EY or NH icon, unknown "ZZ") → the
    `fallback` snippet: a badge with the IATA code (OW / ST / SA for alliances);
  - the CDN fails (`onerror`) → the same badge (the package's fallback only
    covers missing catalog files);
  - `baseUrl` comes from VITE_MARKS_BASE_URL unless a caller gives one.
-->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import { AirlineLogo, AllianceLogo } from '@soaring-symbols/svelte'
  import type { AllianceAssetType, AssetType } from 'soaring-symbols'
  import { planMark, type MarkVariant } from '../core'
  import { MARKS_BASE_URL } from '../app-config'
  import { theme } from '../state/theme.svelte'
  import CodeBadge from './CodeBadge.svelte'

  interface Props {
    /** IATA code (or any getAirline() query). Give this or `alliance`. */
    airline?: string
    /** Alliance name or slug. */
    alliance?: string
    type?: AssetType
    /** Forces a file; by default it follows the surface behind the mark. */
    variant?: MarkVariant
    /** What is right behind the mark: the theme's background by default. */
    surface?: 'auto' | 'light' | 'dark'
    size?: number | string
    /** With `variant="mono"`: paint the mark in this CSS color. */
    color?: string
    since?: number
    baseUrl?: string
    alt?: string
    /** Replaces the default badge (e.g. a tail that falls back to the icon). */
    fallback?: Snippet
    class?: string
  }

  let {
    airline,
    alliance,
    type = 'icon',
    variant,
    surface = 'auto',
    size = 24,
    color,
    since,
    baseUrl,
    alt,
    fallback,
    class: className,
  }: Props = $props()

  /** White border of the light tile, in px (also drives the `.tile` padding). */
  const TILE_PAD = 3

  const isAlliance = $derived(alliance !== undefined)
  const query = $derived(alliance ?? airline ?? '')
  const onDark = $derived(surface === 'dark' || (surface === 'auto' && theme.dark))

  const plan = $derived(
    planMark({
      kind: isAlliance ? 'alliance' : 'airline',
      query,
      type,
      variant,
      surface: onDark ? 'dark' : 'light',
      since,
    }),
  )

  const base = $derived(baseUrl ?? MARKS_BASE_URL)
  const key = $derived([query, type, plan.variant, since, base].join('|'))
  let failedKey = $state<string | null>(null)
  const failed = $derived(failedKey === key)

  const badgeLabel = $derived(alt === '' ? '' : (alt ?? plan.name))

  // Inside a light tile the mark shrinks so the footprint stays the same
  const innerSize = $derived(
    !plan.tile
      ? size
      : typeof size === 'number'
        ? size - TILE_PAD * 2
        : `calc(${size} - ${TILE_PAD * 2}px)`,
  )
</script>

{#snippet whenMissing()}
  {#if fallback}
    {@render fallback()}
  {:else}
    <CodeBadge code={plan.code} color={plan.brand} {size} label={badgeLabel} />
  {/if}
{/snippet}

{#if failed}
  {@render whenMissing()}
{:else}
  <span class={['mark', className]} class:tile={plan.tile} style:--tile-pad="{TILE_PAD}px">
    {#if plan.missing}
      {@render whenMissing()}
    {:else if isAlliance}
      <AllianceLogo
        alliance={query}
        type={type as AllianceAssetType}
        variant={plan.variant}
        size={innerSize}
        {color}
        baseUrl={base}
        {alt}
        onerror={() => (failedKey = key)}
        fallback={whenMissing}
      />
    {:else}
      <AirlineLogo
        airline={query}
        {type}
        variant={plan.variant}
        size={innerSize}
        {color}
        {since}
        baseUrl={base}
        {alt}
        onerror={() => (failedKey = key)}
        fallback={whenMissing}
      />
    {/if}
  </span>
{/if}

<style>
  .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    line-height: 0;
  }

  /* Layout only: the package's <img> is out of reach of scoped styles */
  .mark :global(img) {
    display: block;
    max-width: none;
  }

  .tile {
    padding: var(--tile-pad);
    border-radius: 6px;
    background: #ffffff;
  }
</style>
