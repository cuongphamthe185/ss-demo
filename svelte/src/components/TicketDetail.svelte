<!--
  The open ticket: leg timeline, layovers, baggage, and a card per airline
  (country, founded, alliance) with its tail where the catalog has one; the
  tail's fallback snippet nests the icon.
-->
<script lang="ts">
  import { slide } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import {
    airlineOf,
    allianceOf,
    countryName,
    formatDuration,
    hasAsset,
    type Itinerary,
  } from '../core'
  import { ms } from '../lib/motion'
  import { i18n, t, x } from '../state/i18n.svelte'
  import { phone } from '../state/viewport.svelte'
  import Mark from './Mark.svelte'
  import SegmentTimeline from './SegmentTimeline.svelte'

  interface Props {
    it: Itinerary
    id: string
  }

  let { it, id }: Props = $props()

  const carriers = $derived([...new Set([...it.carriers, ...it.operatingCarriers])])
  const lead = $derived(it.carriers.find((c) => hasAsset(c, 'tail')) ?? it.carriers[0])
  const leadHasTail = $derived(hasAsset(lead, 'tail'))
  const tailSize = $derived(phone.current ? 72 : 96)

  const baggage = $derived(
    it.baggage.pieces === null
      ? t('baggageWeight', { kg: it.baggage.kg })
      : t('baggagePieces', { n: it.baggage.pieces, kg: it.baggage.kg }),
  )
</script>

<div class="detail" {id} transition:slide={{ duration: ms(260), easing: cubicOut }}>
  <div class="grid">
    <div class="main">
      <SegmentTimeline {it} />
      <p class="facts">
        {t('totalTravelTime')}: {formatDuration(it.totalMin, i18n.locale)} · {t('baggage')}: {baggage},
        {t('cabinBag', { kg: it.baggage.cabinKg })}
      </p>
      <p class="facts">{t('localTimes')}</p>
    </div>

    <figure class="tail-card">
      <Mark airline={lead} type="tail" size={tailSize}>
        {#snippet fallback()}
          <Mark airline={lead} type="icon" size={Math.round(tailSize * 0.66)} />
        {/snippet}
      </Mark>
      <figcaption>{x('tailCaption', { type: leadHasTail ? 'tail' : 'icon' })}</figcaption>
    </figure>
  </div>

  <ul class="airlines">
    {#each carriers as code (code)}
      {@const a = airlineOf(code)}
      {@const al = allianceOf(a)}
      <li class="airline">
        <Mark airline={code} size={28} alt="" />
        <div>
          <p class="airline-name">{a.name} <span class="codes">{a.iata} · {a.icao}</span></p>
          <p class="airline-facts">
            {countryName(a.country, i18n.locale)}
            {#if a.founded}· {t('founded')} {a.founded}{/if}
            ·
            {#if al}
              <span class="alliance"><Mark alliance={al.name} size={14} alt="" /> {al.name}</span>
            {:else}
              {t('noAlliance')}
            {/if}
          </p>
        </div>
      </li>
    {/each}
  </ul>
</div>

<style>
  .detail {
    margin-top: 18px;
    padding: 18px 20px;
    border-radius: var(--r-block);
    background: var(--bg);
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 20px;
    align-items: start;
  }

  .facts {
    margin-top: 10px;
    color: var(--muted);
    font-size: 12px;
  }

  .tail-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    min-width: 132px;
    padding: 16px;
    border-radius: var(--r-block);
    background: var(--card);
    box-shadow: var(--shadow);
  }

  figcaption {
    color: var(--muted);
    font-family: var(--font-code);
    font-size: 11px;
  }

  .airlines {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 10px;
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px dashed var(--line);
  }

  .airline {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .airline-name {
    font-weight: 600;
    font-size: 13px;
  }

  .codes {
    color: var(--muted);
    font-weight: 500;
    font-size: 12px;
  }

  .airline-facts {
    color: var(--muted);
    font-size: 12px;
  }

  .alliance {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    vertical-align: middle;
  }

  @media (max-width: 767px) {
    .detail {
      padding: 14px;
    }
    .grid {
      grid-template-columns: 1fr;
    }
    .tail-card {
      flex-direction: row;
      justify-content: center;
    }
  }
</style>
