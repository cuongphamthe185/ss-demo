<script lang="ts">
  import { fade } from 'svelte/transition'
  import {
    airlineName,
    airportShortName,
    compactFlightNumber,
    formatDuration,
    formatPrice,
    formatTime,
    formatWeekdays,
    getAirport,
    LONDON_AIRPORTS,
    ORIGIN,
  } from '../core'
  import { ms } from '../lib/motion'
  import { utcOffsetLabel } from '../lib/time'
  import { i18n, t, x } from '../state/i18n.svelte'
  import { search } from '../state/search.svelte'
  import { phone } from '../state/viewport.svelte'
  import Mark from './Mark.svelte'
  import RouteArc from './RouteArc.svelte'

  const NONSTOP_ID = '01'

  const origin = getAirport(ORIGIN)
  const london = getAirport('LHR')
  const nonstop = $derived(search.all.find((i) => i.id === NONSTOP_ID && i.stops === 0))
  const noon = $derived(Date.parse(`${search.date}T12:00:00Z`))
</script>

<section class="hero" aria-labelledby="hero-title">
  <p class="eyebrow">{t('heroEyebrow')}</p>

  {#key i18n.locale}
    <h1 id="hero-title" in:fade={{ duration: ms(220) }}>
      <span class="from">{t('heroTitleFrom')}</span>
      <span class="arrow" aria-hidden="true">→</span>
      <em class="to">{t('heroTitleTo')}</em>
    </h1>
    <p class="lead" in:fade={{ duration: ms(220) }}>
      {x('airlineCountLead', { count: search.all.length, airlines: search.airlineCount })}
    </p>
  {/key}

  <div class="route">
    <RouteArc compact={phone.current} />
    <div class="ends">
      <div>
        <p class="code">{origin.code}</p>
        <p class="sub">{airportShortName(origin.code, i18n.locale)} · {utcOffsetLabel(noon, origin.timeZone)}</p>
      </div>
      <div class="end-right">
        <p class="code">LON</p>
        <p class="sub">{LONDON_AIRPORTS.join(' · ')} · {utcOffsetLabel(noon, london.timeZone)}</p>
      </div>
    </div>
  </div>

  {#if nonstop}
    {@const seg = nonstop.segments[0]}
    <div class="featured" transition:fade={{ duration: ms(200) }}>
      <Mark airline={seg.carrier} type="logo-stacked" size={phone.current ? 56 : 88} alt="" />
      <div class="featured-body">
        <p class="featured-eyebrow">{t('onlyNonstop')}</p>
        <p class="featured-title">
          {airlineName(seg.carrier)} · {compactFlightNumber(seg.flightNumber)}
        </p>
        <p class="featured-meta">
          {#if !phone.current}
            {formatTime(nonstop.departUtc, origin.timeZone, i18n.locale)} → {formatTime(
              nonstop.arriveUtc,
              nonstop.arrivalAirport.timeZone,
              i18n.locale,
            )} ·
          {/if}
          {formatDuration(nonstop.totalMin, i18n.locale)}
          {#if !phone.current}
            · {formatWeekdays(nonstop.operatingDays, i18n.locale)}
          {:else}
            · {formatPrice(nonstop.price, i18n.locale)}
          {/if}
        </p>
      </div>
      {#if !phone.current}
        <div class="featured-price">
          <span class="from-label">{x('from')}</span>
          <span class="price tabular">{formatPrice(nonstop.price, i18n.locale)}</span>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .hero {
    padding: 40px;
    border-radius: var(--r-hero);
    background: var(--card);
    box-shadow: var(--shadow);
  }

  .eyebrow {
    color: var(--accent-text);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  h1 {
    margin-top: 14px;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 60px;
    line-height: 1.08;
    letter-spacing: -0.02em;
  }

  .arrow {
    color: var(--accent);
    font-family: var(--font-body);
    font-weight: 400;
    font-size: 48px;
    margin: 0 0.1em;
    vertical-align: 0.06em;
  }

  .to {
    color: var(--accent);
    font-style: italic;
  }

  .lead {
    max-width: 62ch;
    margin-top: 14px;
    color: var(--muted);
    font-size: 16px;
  }

  .route {
    margin-top: 28px;
  }

  .ends {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-top: 10px;
  }

  .end-right {
    text-align: right;
  }

  .code {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 22px;
    line-height: 1.2;
  }

  .sub {
    color: var(--muted);
    font-size: 12px;
  }

  .featured {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 20px;
    padding: 18px 24px;
    border-radius: var(--r-tile);
    background: var(--soft);
  }

  .featured-body {
    flex: 1;
    min-width: 0;
  }

  .featured-eyebrow {
    color: var(--accent-text);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.1em;
  }

  .featured-title {
    margin-top: 2px;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 20px;
    line-height: 1.25;
  }

  .featured-meta {
    margin-top: 4px;
    color: var(--muted);
    font-size: 13px;
  }

  .featured-price {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }

  .from-label {
    color: var(--muted);
    font-size: 11px;
  }

  .price {
    font-size: 22px;
    font-weight: 700;
    white-space: nowrap;
  }

  @media (max-width: 767px) {
    .hero {
      padding: 24px 20px;
    }
    h1 {
      font-size: 40px;
    }
    .arrow {
      font-size: 34px;
    }
    .to {
      display: block;
      margin-top: 6px;
    }
    .lead {
      font-size: 15px;
    }
    .route {
      margin-top: 20px;
    }
    .ends {
      display: none;
    }
    .featured {
      gap: 14px;
      padding: 14px 16px;
    }
    .featured-title {
      font-size: 17px;
    }
  }
</style>
