<!--
  Every filter group in a native <dialog> (modal on desktop, bottom sheet on
  phones). Changes apply live (a slider when it is released); "Show N
  flights" just closes it.
-->
<script lang="ts">
  import {
    airlineName,
    airportShortName,
    BAND_KEYS,
    formatBand,
    formatDuration,
    formatPrice,
    formatUsdAmount,
    ORIGIN,
    stopsLabel,
    toggle,
    type CountOption,
    type DepartBand,
    type Filters,
  } from '../core'
  import { i18n, t, tn } from '../state/i18n.svelte'
  import { search } from '../state/search.svelte'
  import Mark from './Mark.svelte'

  interface Props {
    open: boolean
  }

  let { open = $bindable(false) }: Props = $props()

  let dialog = $state<HTMLDialogElement>()

  $effect(() => {
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  })

  type ChipKey = 'stops' | 'alliances' | 'arrivalAirports' | 'departBands'
  type ChipValue = Filters[ChipKey][number]
  type MaxKey = 'maxPriceUsd' | 'maxDurationMin'

  const f = $derived(search.filters)
  const o = $derived(search.options)

  const chipOptions = (key: ChipKey) => o[key] as readonly CountOption<ChipValue>[]
  const isOn = (key: ChipKey, value: ChipValue) => (f[key] as readonly ChipValue[]).includes(value)

  function flip(key: ChipKey, value: ChipValue) {
    search.setFilters({ [key]: toggle(f[key] as readonly ChipValue[], value) } as Partial<Filters>)
  }

  // A slider's value while it is dragged: the label follows every tick, the
  // filter (and the list's re-filter + flip) only the committed value
  let draft = $state<Partial<Record<MaxKey, number>>>({})

  function setMax(key: MaxKey, value: number, max: number) {
    draft[key] = undefined
    search.setFilters({ [key]: value >= max ? null : value })
  }

  function onBackdrop(e: MouseEvent) {
    if (e.target === dialog) open = false
  }
</script>

{#snippet chipLabel(key: ChipKey, value: ChipValue)}
  {#if key === 'stops'}
    {stopsLabel(i18n.locale, value as number)}
  {:else if key === 'alliances'}
    <Mark alliance={String(value)} size={16} alt="" />
    {value}
  {:else if key === 'arrivalAirports'}
    <strong>{value}</strong>
    {airportShortName(String(value), i18n.locale)}
  {:else}
    {t(BAND_KEYS[value as DepartBand])}
    <span class="band tabular">{formatBand(value as DepartBand)}</span>
  {/if}
{/snippet}

{#snippet chipGroup(key: ChipKey, legend: string)}
  <fieldset>
    <legend>{legend}</legend>
    <div class="chips">
      {#each chipOptions(key) as option (option.value)}
        <button type="button" class="chip" aria-pressed={isOn(key, option.value)} onclick={() => flip(key, option.value)}>
          {@render chipLabel(key, option.value)} · {option.count}
        </button>
      {/each}
    </div>
  </fieldset>
{/snippet}

{#snippet range(
  key: MaxKey,
  legend: string,
  bounds: { readonly min: number; readonly max: number },
  step: number,
  format: (value: number) => string,
)}
  {@const value = draft[key] ?? f[key] ?? bounds.max}
  <fieldset>
    <legend>{legend}</legend>
    <label class="range">
      <span class="range-value tabular">
        {value >= bounds.max ? t('noLimit') : t('upTo', { value: format(value) })}
      </span>
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        {step}
        {value}
        aria-label={legend}
        aria-valuetext={format(value)}
        oninput={(e) => (draft[key] = Number(e.currentTarget.value))}
        onchange={(e) => setMax(key, Number(e.currentTarget.value), bounds.max)}
      />
    </label>
  </fieldset>
{/snippet}

<dialog
  bind:this={dialog}
  class="sheet"
  aria-labelledby="filters-title"
  onclose={() => (open = false)}
  onclick={onBackdrop}
>
  <div class="inner">
    <span class="handle" aria-hidden="true"></span>
    <header>
      <h2 id="filters-title">{t('filters')}</h2>
      <button type="button" class="close" aria-label={t('close')} onclick={() => (open = false)}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </button>
    </header>

    <div class="groups">
      {@render chipGroup('stops', t('filterStops'))}
      {@render chipGroup('alliances', t('filterAlliance'))}

      <fieldset>
        <legend>{t('filterAirlines')}</legend>
        <ul class="airlines">
          {#each o.airlines as a (a.code)}
            <li>
              <label class="airline">
                <input
                  type="checkbox"
                  checked={f.airlines.includes(a.code)}
                  onchange={() => search.setFilters({ airlines: toggle(f.airlines, a.code) })}
                />
                <Mark airline={a.code} size={24} alt="" />
                <span class="airline-name">{airlineName(a.code)}</span>
                <span class="airline-price tabular">{t('lowestFrom', { price: formatPrice(a.minPrice, i18n.locale) })}</span>
              </label>
            </li>
          {/each}
        </ul>
      </fieldset>

      {@render chipGroup('arrivalAirports', t('filterArriveAt'))}
      {@render chipGroup('departBands', t('filterDeparture', { airport: ORIGIN }))}
      {@render range('maxPriceUsd', t('filterMaxPrice'), o.priceUsd, 1, (v) => formatUsdAmount(v, i18n.locale))}
      {@render range('maxDurationMin', t('filterMaxDuration'), o.durationMin, 5, (v) => formatDuration(v, i18n.locale))}
    </div>

    <footer>
      <button type="button" class="reset" disabled={search.activeCount === 0} onclick={() => search.resetFilters()}>
        {t('clearAll')}
      </button>
      <button type="button" class="show" onclick={() => (open = false)}>
        {tn('showFlights', search.filtered.length)}
      </button>
    </footer>
  </div>
</dialog>

<style>
  .sheet {
    width: min(560px, calc(100% - 32px));
    max-height: min(86vh, 860px);
    padding: 0;
    border: 0;
    border-radius: 24px;
    background: var(--card);
    color: var(--ink);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }

  .sheet[open] {
    display: flex;
  }

  .sheet::backdrop {
    background: var(--backdrop);
  }

  .inner {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: inherit;
  }

  .handle {
    display: none;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px 8px;
  }

  h2 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 24px;
  }

  .close {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--ink);
  }

  .groups {
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px 24px 16px;
  }

  fieldset {
    margin: 0;
    padding: 14px 0;
    border: 0;
    border-top: 1px solid var(--line);
  }

  fieldset:first-child {
    border-top: 0;
  }

  legend {
    padding: 0 0 10px;
    float: left;
    width: 100%;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .chips {
    clear: both;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
    color: var(--ink);
    font-size: 13px;
  }

  .chip[aria-pressed='true'] {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--bg);
    font-weight: 600;
  }

  .band {
    color: inherit;
    opacity: 0.75;
    font-size: 12px;
  }

  .airlines {
    clear: both;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 2px 12px;
  }

  .airline {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 4px 6px;
    border-radius: 12px;
    cursor: pointer;
  }

  .airline:hover {
    background: var(--bg);
  }

  .airline input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--accent-solid);
  }

  .airline-name {
    flex: 1;
    min-width: 0;
    font-size: 13px;
    font-weight: 500;
  }

  .airline-price {
    color: var(--muted);
    font-size: 12px;
    white-space: nowrap;
  }

  .range {
    clear: both;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .range-value {
    font-weight: 600;
  }

  .range input {
    width: 100%;
    min-height: 32px;
    accent-color: var(--accent-solid);
  }

  footer {
    display: flex;
    gap: 10px;
    padding: 14px 24px 20px;
    border-top: 1px solid var(--line);
  }

  .reset {
    min-height: 48px;
    padding: 0 18px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--ink);
    font-weight: 600;
  }

  .reset:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .show {
    flex: 1;
    min-height: 48px;
    border: 0;
    border-radius: var(--r-pill);
    background: var(--accent-solid);
    color: var(--on-accent);
    font-weight: 700;
    font-size: 15px;
  }

  @media (max-width: 767px) {
    .sheet {
      width: 100%;
      max-width: 100%;
      max-height: 88vh;
      margin: auto 0 0;
      border-radius: 20px 20px 0 0;
    }
    .handle {
      display: block;
      width: 40px;
      height: 4px;
      margin: 10px auto 0;
      border-radius: 2px;
      background: var(--line);
    }
    header {
      padding: 8px 16px 4px;
    }
    .groups {
      padding: 4px 16px 12px;
    }
    footer {
      padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
    }
    .chip {
      min-height: 44px;
    }
  }
</style>
