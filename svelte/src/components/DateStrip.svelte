<!--
  The 7-day flexible-dates strip. Prices "load" through a pretend fetch
  (400–600 ms) so the {#await} block has a pending state to show.
-->
<script lang="ts">
  import { currencyOf, dayPrices, formatDate, formatPrice, formatPriceCompact, type DayPrice } from '../core'
  import { fakeLatency } from '../lib/time'
  import { i18n, t } from '../state/i18n.svelte'
  import { search } from '../state/search.svelte'
  import { phone } from '../state/viewport.svelte'

  // One request for the fixed window; prices are locale-free, formatting isn't
  const prices: Promise<DayPrice[]> = fakeLatency(() => dayPrices(search.dates))

  // The amount without its symbol: compact on phones ("19,3 Tr" / "742"), in
  // full on wider screens, with the currency on its own small line there
  function amount(day: DayPrice): string {
    if (!day.min) return '–'
    const format = phone.current ? formatPriceCompact : formatPrice
    return format(day.min, i18n.locale, { symbol: false })
  }

  /** "Thứ 7 19/12" / "Sat 19 Dec". */
  function dayLabel(date: string): string {
    return `${formatDate(date, i18n.locale, 'weekday')} ${formatDate(date, i18n.locale, 'day')}`
  }

  function selectedIntoView(node: HTMLElement, selected: boolean) {
    // Scroll the strip only (scrollIntoView would also move the page)
    const list = node.closest('ul')
    if (!selected || !phone.current || !list) return
    const a = node.getBoundingClientRect()
    const b = list.getBoundingClientRect()
    list.scrollLeft += a.left - b.left - (b.width - a.width) / 2
  }
</script>

<section class="strip" aria-label={t('dateStripLabel')}>
  {#await prices}
    <ul class="days bleed-scroll" aria-busy="true">
      {#each search.dates as date (date)}
        <li><div class="day skeleton"><span></span><span></span><span></span></div></li>
      {/each}
    </ul>
    <p class="visually-hidden" role="status">{t('loading')}</p>
  {:then days}
    <ul class="days bleed-scroll">
      {#each days as day (day.date)}
        {@const selected = day.date === search.date}
        <li>
          <button
            type="button"
            class="day"
            class:selected
            class:cheapest={day.cheapest && !selected}
            disabled={!day.min}
            aria-pressed={selected}
            aria-label="{formatDate(day.date, i18n.locale, 'long')}, {day.min
              ? t('fromPrice', { price: formatPrice(day.min, i18n.locale) })
              : t('noFlightsThatDay')}{day.cheapest ? ` · ${t('cheapestOfWeek')}` : ''}"
            onclick={() => search.setDate(day.date)}
            use:selectedIntoView={selected}
          >
            <span class="label">{dayLabel(day.date)}</span>
            <span class="amount tabular">{amount(day)}</span>
            {#if !phone.current}
              <span class="note">
                {#if day.cheapest}{t('cheapestOfWeek')}{:else if !day.min}{t('noFlightsThatDay')}{:else}{currencyOf(
                    i18n.locale,
                  )}{/if}
              </span>
            {/if}
          </button>
        </li>
      {/each}
    </ul>
  {/await}
</section>

<style>
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 10px;
  }

  .day {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 100%;
    height: 100%;
    min-height: 78px;
    padding: 12px 6px;
    border: 1px solid var(--line);
    border-radius: var(--r-tile);
    background: var(--card);
    color: var(--ink);
    box-shadow: var(--shadow);
    transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
  }

  button.day:hover:not(:disabled):not(.selected) {
    transform: translateY(-2px);
  }

  .day:disabled {
    cursor: default;
    opacity: 0.6;
  }

  .label {
    color: var(--muted);
    font-size: 12px;
    font-weight: 500;
  }

  .amount {
    font-size: 15px;
    font-weight: 700;
    white-space: nowrap;
  }

  .note {
    color: var(--muted);
    font-size: 11px;
    line-height: 1.3;
  }

  .cheapest .amount,
  .cheapest .note {
    color: var(--ok-text);
  }

  .selected {
    border-color: var(--accent-solid);
    background: var(--accent-solid);
    color: var(--on-accent);
  }

  .selected .label,
  .selected .note {
    color: var(--on-accent);
  }

  .skeleton {
    gap: 8px;
  }

  .skeleton span {
    display: block;
    height: 10px;
    border-radius: 6px;
    background: var(--skeleton);
    animation: pulse 1.2s ease-in-out infinite;
  }

  .skeleton span:nth-child(1) {
    width: 55%;
  }
  .skeleton span:nth-child(2) {
    width: 75%;
    height: 14px;
  }
  .skeleton span:nth-child(3) {
    width: 30%;
  }

  @keyframes pulse {
    50% {
      opacity: 0.45;
    }
  }

  @media (max-width: 767px) {
    .days {
      display: flex;
      gap: 8px;
      padding-block: 4px 12px;
    }
    .day {
      width: 108px;
      min-height: 64px;
      padding: 10px 12px;
      align-items: flex-start;
    }
    .label {
      font-size: 13px;
    }
    .amount {
      font-size: 16px;
    }
  }
</style>
