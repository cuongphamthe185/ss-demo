<!--
  One itinerary as a boarding pass: main part | perforation with notches |
  stub (price, select, details). Stacked on phones with a horizontal
  perforation. Tilts toward the pointer with a Spring on hover.
-->
<script lang="ts">
  import { prefersReducedMotion, Spring } from 'svelte/motion'
  import {
    airlineName,
    formatDate,
    formatDayOffset,
    formatDuration,
    formatList,
    formatPrice,
    formatTime,
    compactFlightNumber,
    hasAsset,
    stopsLabel,
    type Itinerary,
  } from '../core'
  import { PLANE_PATH } from '../lib/icons'
  import type { Tag } from '../lib/tags'
  import { i18n, t, tn, x } from '../state/i18n.svelte'
  import { finePointer, phone } from '../state/viewport.svelte'
  import Mark from './Mark.svelte'
  import PriceTween from './PriceTween.svelte'
  import TicketDetail from './TicketDetail.svelte'

  interface Props {
    it: Itinerary
    tags: readonly Tag[]
  }

  let { it, tags }: Props = $props()

  let expanded = $state(false)
  let selected = $state(false)

  const detailId = $derived(`ticket-${it.id}-detail`)
  const lead = $derived(it.carriers[0])
  const others = $derived(it.carriers.slice(1))
  const name = $derived(it.carriers.map(airlineName).join(' + '))
  const numbers = $derived(it.segments.map((s) => compactFlightNumber(s.flightNumber)).join(' · '))
  const leadHasIcon = $derived(hasAsset(lead, 'icon'))
  const decoTail = $derived(!phone.current && hasAsset(lead, 'tail'))
  const iconSize = $derived(phone.current ? 32 : 40)
  const allianceSize = $derived(phone.current ? 18 : 22)

  const dep = $derived(formatTime(it.departUtc, it.departureAirport.timeZone, i18n.locale))
  const arr = $derived(formatTime(it.arriveUtc, it.arrivalAirport.timeZone, i18n.locale))
  const depDate = $derived(formatDate(it.departUtc, i18n.locale, 'short', it.departureAirport.timeZone))

  const stopsLine = $derived.by(() => {
    const label = stopsLabel(i18n.locale, it.stops)
    if (it.stops === 0) return label
    if (phone.current) {
      const codes = it.layovers.map((l) => l.airport.code).join(', ')
      const overnight = it.layovers.some((l) => l.overnight) ? ` · ${t('flagOvernight').toLowerCase()}` : ''
      return `${label} · ${codes}${overnight}`
    }
    if (it.layovers.length === 1) {
      const l = it.layovers[0]
      return `${label} · ${l.airport.city[i18n.locale]} (${l.airport.code}) ${formatDuration(l.minutes, i18n.locale)}`
    }
    return `${label} · ${formatList(
      it.layovers.map((l) => `${l.airport.city[i18n.locale]} (${l.airport.code})`),
      i18n.locale,
    )}`
  })

  const toggleLabel = $derived(
    t('toggleDetails', {
      airline: name,
      from: it.departureAirport.code,
      to: it.arrivalAirport.code,
      price: formatPrice(it.price, i18n.locale),
    }),
  )

  // Hover tilt (fine pointers only, never with reduced motion or while open)
  const tilt = new Spring({ x: 0, y: 0 }, { stiffness: 0.12, damping: 0.5 })
  const canTilt = $derived(finePointer.current && !prefersReducedMotion.current && !expanded)

  // Measured once per hover (and again after the card opens or closes)
  let rect: DOMRect | undefined

  function onEnter(e: PointerEvent) {
    rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  }

  function onMove(e: PointerEvent) {
    if (!canTilt) {
      rect = undefined
      return
    }
    const r = (rect ??= (e.currentTarget as HTMLElement).getBoundingClientRect())
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    tilt.target = { x: px * 3, y: -py * 4 }
  }

  function onLeave() {
    rect = undefined
    tilt.target = { x: 0, y: 0 }
  }

  $effect(() => {
    if (!canTilt) tilt.set({ x: 0, y: 0 }, { instant: true })
  })

  const transform = $derived(
    tilt.current.x === 0 && tilt.current.y === 0
      ? undefined
      : `perspective(1200px) rotateX(${tilt.current.y.toFixed(3)}deg) rotateY(${tilt.current.x.toFixed(3)}deg)`,
  )
</script>

<article
  class="ticket"
  class:expanded
  class:selected
  style:transform
  onpointerenter={onEnter}
  onpointermove={onMove}
  onpointerleave={onLeave}
  aria-labelledby="ticket-{it.id}-name"
>
  <div class="main">
    <div class="head">
      <Mark airline={lead} size={iconSize} alt="" />
      {#each others as code (code)}
        <Mark airline={code} size={Math.round(iconSize * 0.6)} alt="" />
      {/each}
      <div class="title">
        <h3 id="ticket-{it.id}-name" class="name">
          {name}
          {#if decoTail}
            <span class="deco"><Mark airline={lead} type="tail" size={30} alt="" /></span>
          {/if}
        </h3>
        <p class="numbers tabular">{numbers}</p>
      </div>
      <div class="badges">
        {#each tags as tag (tag.key)}
          <span class="tag {tag.tone}">{t(tag.key)}</span>
        {/each}
        {#each it.alliances as a (a)}
          <Mark alliance={a} size={allianceSize} alt={a} />
        {/each}
      </div>
    </div>

    <div class="times">
      <div class="end">
        <p class="time tabular">{dep}</p>
        <p class="where">
          {it.departureAirport.code}{#if !phone.current}
            · {depDate}{/if}
        </p>
      </div>
      <div class="middle">
        <p class="duration">{formatDuration(it.totalMin, i18n.locale)}</p>
        <div class="line" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path d={PLANE_PATH} />
          </svg>
        </div>
        <p class="stops" class:nonstop={it.stops === 0}>{stopsLine}</p>
      </div>
      <div class="end right">
        <p class="time tabular">
          {arr}{#if it.dayOffset > 0}<sup aria-hidden="true">{formatDayOffset(it.dayOffset)}</sup><span
              class="visually-hidden">, {tn('arrivesDaysLater', it.dayOffset)}</span
            >{/if}
        </p>
        <p class="where">
          {it.arrivalAirport.code}{#if !phone.current}
            · {it.arrivalAirport.name.en}{/if}
        </p>
      </div>
    </div>

    {#if !leadHasIcon}
      <p class="note">{x('fallbackNote', { type: 'icon' })}</p>
    {/if}

    {#if expanded}
      <TicketDetail {it} id={detailId} />
    {/if}
  </div>

  <div class="stub">
    <div class="price-box">
      {#if !phone.current}<span class="from">{x('from')}</span>{/if}
      <span class="price"><PriceTween price={it.price} /></span>
      <span class="per">{phone.current ? t('perAdult') : t('perAdultInclTaxes')}</span>
    </div>
    <div class="actions">
      <button
        type="button"
        class="select"
        aria-pressed={selected}
        onclick={() => (selected = !selected)}
      >
        {selected ? x('selected') : phone.current ? t('select') : t('selectFlight')}
      </button>
      <button
        type="button"
        class="toggle"
        aria-expanded={expanded}
        aria-controls={expanded ? detailId : undefined}
        aria-label={toggleLabel}
        onclick={() => (expanded = !expanded)}
      >
        {expanded ? t('showLess') : t('details')}
        <span class="caret" class:up={expanded} aria-hidden="true">▾</span>
      </button>
    </div>
  </div>
</article>

<style>
  .ticket {
    --notch: 28px;
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--stub);
    border-radius: var(--r-ticket);
    background: var(--card);
    box-shadow: var(--shadow);
    overflow: hidden;
    transform-origin: center;
    transition: box-shadow 200ms ease;
    will-change: transform;
  }

  .ticket:hover {
    box-shadow: var(--shadow-hover);
  }

  .ticket.selected {
    box-shadow: 0 0 0 2px var(--accent-solid), var(--shadow);
  }

  .main {
    min-width: 0;
    padding: 24px 28px;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .title {
    flex: 1;
    min-width: 0;
  }

  .name {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 20px;
    line-height: 1.2;
  }

  .deco {
    display: inline-flex;
  }

  .numbers {
    color: var(--muted);
    font-size: 12px;
  }

  .badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  .tag {
    padding: 3px 10px;
    border-radius: var(--r-pill);
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .tag.accent {
    background: var(--soft);
    color: var(--accent-text);
  }

  .tag.ok {
    background: var(--ok-soft);
    color: var(--ok-text);
  }

  .tag.warn {
    background: var(--warn-soft);
    color: var(--warn-text);
  }

  .times {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 18px;
    margin-top: 16px;
  }

  .time {
    font-size: 32px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  sup {
    margin-left: 2px;
    color: var(--accent-text);
    font-size: 12px;
    font-weight: 700;
    vertical-align: super;
  }

  .where {
    margin-top: 4px;
    color: var(--muted);
    font-size: 12px;
    white-space: nowrap;
  }

  .right {
    text-align: right;
  }

  .middle {
    text-align: center;
    min-width: 0;
  }

  .duration {
    font-size: 12px;
    font-weight: 600;
  }

  .line {
    position: relative;
    display: grid;
    place-items: center;
    height: 18px;
    margin: 4px 0;
  }

  .line::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background: var(--line);
  }

  .line svg {
    position: relative;
    padding: 0 6px;
    box-sizing: content-box;
    background: var(--card);
    fill: var(--accent);
  }

  .stops {
    color: var(--muted);
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .stops.nonstop {
    color: var(--ok-text);
    font-weight: 600;
  }

  .note {
    margin-top: 10px;
    color: var(--accent-text);
    font-size: 11px;
    font-weight: 500;
  }

  /* Stub, perforation, notches */
  .stub {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 20px 16px;
    text-align: center;
    background-image: linear-gradient(to bottom, var(--line) 50%, transparent 50%);
    background-position: left top;
    background-size: 2px 12px;
    background-repeat: repeat-y;
  }

  .stub::before,
  .stub::after {
    content: '';
    position: absolute;
    left: calc(var(--notch) / -2 + 1px);
    width: var(--notch);
    height: var(--notch);
    border-radius: 50%;
    background: var(--bg);
  }

  .stub::before {
    top: calc(var(--notch) / -2);
  }

  .stub::after {
    bottom: calc(var(--notch) / -2);
  }

  .price-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .from {
    color: var(--muted);
    font-size: 11px;
  }

  .price {
    font-size: 22px;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
  }

  .per {
    color: var(--muted);
    font-size: 11px;
  }

  .actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .select {
    min-height: 40px;
    padding: 0 22px;
    border: 0;
    border-radius: var(--r-pill);
    background: var(--accent-solid);
    color: var(--on-accent);
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
    transition: transform 120ms ease, background-color 160ms ease;
  }

  .select:hover {
    transform: translateY(-1px);
  }

  .select[aria-pressed='true'] {
    background: var(--ink);
    color: var(--bg);
  }

  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 36px;
    padding: 0 10px;
    border: 0;
    background: transparent;
    color: var(--accent-text);
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }

  .caret {
    font-size: 10px;
    transition: transform 200ms ease;
  }

  .caret.up {
    transform: rotate(180deg);
  }

  @media (max-width: 1023px) {
    .main {
      padding: 22px 22px;
    }
    .time {
      font-size: 28px;
    }
    .price {
      font-size: 19px;
    }
  }

  @media (max-width: 767px) {
    .ticket {
      --notch: 22px;
      grid-template-columns: 1fr;
    }
    .main {
      padding: 18px 18px 16px;
    }
    .name {
      font-size: 17px;
    }
    .head {
      gap: 10px;
      align-items: flex-start;
    }
    .badges {
      gap: 6px;
    }
    .times {
      gap: 10px;
      margin-top: 14px;
    }
    .time {
      font-size: 24px;
    }
    .stops {
      white-space: normal;
    }
    .stub {
      flex-direction: row;
      justify-content: space-between;
      padding: 14px 18px 16px;
      text-align: left;
      background-image: linear-gradient(to right, var(--line) 50%, transparent 50%);
      background-position: left top;
      background-size: 12px 2px;
      background-repeat: repeat-x;
    }
    .stub::before,
    .stub::after {
      top: calc(var(--notch) / -2 + 1px);
      bottom: auto;
    }
    .stub::before {
      left: calc(var(--notch) / -2);
    }
    .stub::after {
      left: auto;
      right: calc(var(--notch) / -2);
    }
    .price-box {
      align-items: flex-start;
    }
    .price {
      font-size: 18px;
    }
    .actions {
      flex-direction: row-reverse;
      gap: 6px;
    }
    .select {
      min-height: 44px;
      padding: 0 22px;
      font-size: 15px;
    }
    .toggle {
      min-height: 44px;
      padding: 0 8px;
    }
  }
</style>
