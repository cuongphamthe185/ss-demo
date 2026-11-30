<!--
  The sticky bar: quick filter chips, the result count (Tween, announced
  through a live region) and the sort control (pill tabs with a crossfaded
  indicator; a native <select> on phones).
-->
<script lang="ts">
  import type { AllianceName } from 'soaring-symbols'
  import { Tween } from 'svelte/motion'
  import { crossfade } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import {
    formatDate,
    formatDuration,
    SORT_KEYS,
    stopsLabel,
    toggle,
    type MessageKey,
    type SortKey,
  } from '../core'
  import { ms } from '../lib/motion'
  import { i18n, t, tn, x } from '../state/i18n.svelte'
  import { search } from '../state/search.svelte'
  import { phone } from '../state/viewport.svelte'
  import Mark from './Mark.svelte'

  interface Props {
    onOpenFilters: () => void
    filtersOpen: boolean
  }

  let { onOpenFilters, filtersOpen }: Props = $props()

  const QUICK_ALLIANCES: readonly AllianceName[] = ['SkyTeam', 'Star Alliance', 'oneworld']
  const UNDER_MIN = 20 * 60

  const SORT_LABELS: Record<SortKey, MessageKey> = {
    best: 'sortBest',
    price: 'sortPrice',
    duration: 'sortDuration',
    departure: 'sortDeparture',
    arrival: 'sortArrival',
  }

  const count = Tween.of(() => search.filtered.length, { duration: () => ms(320), easing: cubicOut })
  const [send, receive] = crossfade({ duration: () => ms(260), easing: cubicOut })

  const stopCount = (n: number) => search.options.stops.find((s) => s.value === n)?.count ?? 0
  const alliances = $derived(
    QUICK_ALLIANCES.filter((a) => search.options.alliances.some((o) => o.value === a)),
  )

  function toggleStops(n: number) {
    search.setFilters({ stops: toggle(search.filters.stops, n) })
  }
</script>

<div class="bar">
  <div class="chips bleed-scroll" role="group" aria-label={x('quickFilters')}>
    {#snippet filtersChip()}
      <button
        type="button"
        class="chip filters"
        class:active={search.activeCount > 0}
        aria-haspopup="dialog"
        aria-expanded={filtersOpen}
        onclick={onOpenFilters}
      >
        {search.activeCount > 0 ? t('filtersWithCount', { n: search.activeCount }) : t('filters')}
        <span class="caret" aria-hidden="true">▾</span>
      </button>
    {/snippet}

    {#if phone.current}{@render filtersChip()}{/if}

    {#if !phone.current}
    <button
      type="button"
      class="chip all"
      aria-pressed={search.activeCount === 0}
      onclick={() => search.resetFilters()}
    >
      {t('allFilters')} · {search.all.length}
    </button>
    {/if}

    {#each [0, 1] as n (n)}
      {#if stopCount(n) > 0}
        <button
          type="button"
          class="chip"
          aria-pressed={search.filters.stops.includes(n)}
          onclick={() => toggleStops(n)}
        >
          {stopsLabel(i18n.locale, n)} · {stopCount(n)}
        </button>
      {/if}
    {/each}

    {#each alliances as a (a)}
      <button
        type="button"
        class="chip"
        aria-pressed={search.filters.alliances.includes(a)}
        onclick={() => search.setFilters({ alliances: toggle(search.filters.alliances, a) })}
      >
        <Mark alliance={a} size={phone.current ? 14 : 16} alt="" />
        {a}
      </button>
    {/each}

    <button
      type="button"
      class="chip"
      aria-pressed={search.filters.maxDurationMin === UNDER_MIN}
      onclick={() =>
        search.setFilters({
          maxDurationMin: search.filters.maxDurationMin === UNDER_MIN ? null : UNDER_MIN,
        })}
    >
      {t('under', { value: formatDuration(UNDER_MIN, i18n.locale) })}
    </button>

    {#if !phone.current}{@render filtersChip()}{/if}
  </div>

  <div class="meta">
    <p class="count tabular" aria-hidden="true">
      {tn('flights', Math.round(count.current))} · {formatDate(search.date, i18n.locale, 'short')}{#if !phone.current}
        · {tn('adults', 1)}{/if}
    </p>
    <p class="visually-hidden" role="status" aria-live="polite">
      {tn('flights', search.filtered.length)}
    </p>

    {#if phone.current}
      <label class="sort-select">
        <span class="visually-hidden">{t('sort')}</span>
        <select bind:value={search.sort}>
          {#each SORT_KEYS as key (key)}
            <option value={key}>{t(SORT_LABELS[key])}</option>
          {/each}
        </select>
        <span class="caret" aria-hidden="true">▾</span>
      </label>
    {:else}
      <div class="sort" role="group" aria-label={x('sortOptions')}>
        {#each SORT_KEYS as key (key)}
          <button type="button" aria-pressed={search.sort === key} onclick={() => (search.sort = key)}>
            {#if search.sort === key}
              <span class="indicator" in:receive={{ key: 'sort' }} out:send={{ key: 'sort' }}></span>
            {/if}
            <span class="text">{t(SORT_LABELS[key])}</span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .bar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px 0;
    background: var(--sticky-bg);
    /* full-bleed background behind the 880px column */
    box-shadow: 0 0 0 100vmax var(--sticky-bg);
    clip-path: inset(0 -100vmax);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 36px;
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
    color: var(--ink);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
  }

  .chip:hover {
    border-color: var(--faint);
  }

  .chip[aria-pressed='true'] {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--bg);
    font-weight: 600;
  }

  .chip.filters.active {
    border-color: var(--accent-text);
    color: var(--accent-text);
    font-weight: 600;
  }

  .caret {
    font-size: 10px;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
  }

  .count {
    color: var(--muted);
    font-size: 13px;
  }

  .sort {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
  }

  .sort button {
    position: relative;
    min-height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--muted);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
  }

  .sort button[aria-pressed='true'] {
    color: var(--accent-text);
    font-weight: 600;
  }

  .indicator {
    position: absolute;
    inset: 0;
    border-radius: var(--r-pill);
    background: var(--soft);
  }

  .text {
    position: relative;
  }

  .sort-select {
    position: relative;
    display: inline-flex;
    align-items: center;
    color: var(--accent-text);
    font-weight: 600;
  }

  .sort-select select {
    appearance: none;
    min-height: 44px;
    padding: 0 18px 0 8px;
    border: 0;
    background: transparent;
    color: var(--accent-text);
    font-size: 14px;
    font-weight: 600;
    text-align: right;
  }

  .sort-select .caret {
    position: absolute;
    right: 2px;
    pointer-events: none;
  }

  @media (max-width: 767px) {
    .bar {
      gap: 6px;
      padding: 10px 0 4px;
    }
    .chips {
      flex-wrap: nowrap;
      padding-block: 2px 6px;
      scroll-snap-type: x proximity;
    }
    .chip {
      min-height: 44px;
      padding: 0 16px;
      font-size: 14px;
    }
    .count {
      font-size: 14px;
    }
    .chip.filters,
    .chip.filters.active {
      border-color: var(--ink);
      background: var(--ink);
      color: var(--bg);
      font-weight: 600;
    }
  }
</style>
