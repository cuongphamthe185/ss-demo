<!-- Each leg (local times, flight, aircraft, codeshare) and each layover with its flags. -->
<script lang="ts">
  import {
    airlineName,
    compactFlightNumber,
    formatDayOffset,
    formatDuration,
    formatTime,
    type Airport,
    type Itinerary,
  } from '../core'
  import { dayOffsetFrom } from '../lib/time'
  import { i18n, t, x } from '../state/i18n.svelte'
  import Mark from './Mark.svelte'

  interface Props {
    it: Itinerary
  }

  let { it }: Props = $props()

  const place = (a: Airport) => `${a.city[i18n.locale]} (${a.code})`
</script>

<ol class="timeline">
  {#each it.segments as seg, i (seg.flightNumber + i)}
    {@const depOffset = dayOffsetFrom(it.date, seg.departUtc, seg.from.timeZone)}
    {@const arrOffset = dayOffsetFrom(it.date, seg.arriveUtc, seg.to.timeZone)}
    <li class="leg">
      <p class="leg-route">
        <span class="tabular">{formatTime(seg.departUtc, seg.from.timeZone, i18n.locale)}</span>{#if depOffset > 0}<sup
            >{formatDayOffset(depOffset)}</sup
          >{/if}
        {place(seg.from)} →
        <span class="tabular">{formatTime(seg.arriveUtc, seg.to.timeZone, i18n.locale)}</span>{#if arrOffset > 0}<sup
            >{formatDayOffset(arrOffset)}</sup
          >{/if}
        {place(seg.to)}
      </p>
      <p class="leg-meta">
        <Mark airline={seg.carrier} size={16} alt="" />
        <span>
          {x('leg', { n: i + 1 })} · {compactFlightNumber(seg.flightNumber)} · {seg.aircraft} · {formatDuration(
            seg.blockMin,
            i18n.locale,
          )}
        </span>
      </p>
      {#if seg.codeshare}
        <p class="codeshare">
          <Mark airline={seg.operatingCarrier} size={16} alt="" />
          <span>{t('operatedBy', { airline: airlineName(seg.operatingCarrier) })}</span>
        </p>
      {/if}
    </li>

    {#if it.layovers[i]}
      {@const l = it.layovers[i]}
      {@const next = it.segments[i + 1]}
      <li class="layover">
        <p>
          <strong>{t('layoverDuration', { duration: formatDuration(l.minutes, i18n.locale) })}</strong>
          · {place(l.airport)}
        </p>
        <p class="flags">
          {#if l.short}<span class="flag">{t('flagShort')}</span>{/if}
          {#if l.long}<span class="flag">{t('flagLong')}</span>{/if}
          {#if l.overnight}<span class="flag">{t('flagOvernight')}</span>{/if}
          {#if l.isHub && l.hubOf}<span class="flag hub">{t('hubOf', { airline: airlineName(l.hubOf) })}</span>{/if}
          {#if next && next.carrier !== seg.carrier}<span class="flag">{t('changeAirlines')}</span>{/if}
        </p>
      </li>
    {/if}
  {/each}
</ol>

<style>
  .timeline {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .leg {
    position: relative;
    padding-left: 16px;
  }

  .leg::before {
    content: '';
    position: absolute;
    left: 0;
    top: 4px;
    bottom: 4px;
    width: 3px;
    border-radius: 2px;
    background: var(--accent);
  }

  .leg-route {
    font-weight: 600;
    font-size: 14px;
  }

  sup {
    margin-left: 1px;
    color: var(--accent-text);
    font-size: 10px;
    font-weight: 700;
  }

  .leg-meta,
  .codeshare {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 3px;
    color: var(--muted);
    font-size: 12px;
  }

  .codeshare {
    color: var(--accent-text);
    font-weight: 500;
  }

  .layover {
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--warn-soft);
    color: var(--warn-text);
    font-size: 12px;
  }

  .flags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }

  .flags:empty {
    display: none;
  }

  .flag {
    padding: 2px 8px;
    border: 1px solid currentColor;
    border-radius: var(--r-pill);
    font-size: 11px;
    font-weight: 600;
  }
</style>
