<script lang="ts">
  import { t } from './state/i18n.svelte'
  import ComponentLab from './components/ComponentLab.svelte'
  import DateStrip from './components/DateStrip.svelte'
  import FilterChips from './components/FilterChips.svelte'
  import FilterSheet from './components/FilterSheet.svelte'
  import Footer from './components/Footer.svelte'
  import Hero from './components/Hero.svelte'
  import TicketList from './components/TicketList.svelte'
  import TopBar from './components/TopBar.svelte'

  let filtersOpen = $state(false)
</script>

<svelte:head>
  <title>{t('brandSvelte')} · {t('routeTitle')} · Svelte 5</title>
</svelte:head>

<a class="skip" href="#results">{t('skipToResults')}</a>

<div class="page" id="top">
  <TopBar />
  <main class="column">
    <Hero />
    <DateStrip />
    <div class="results-block">
      <FilterChips onOpenFilters={() => (filtersOpen = true)} {filtersOpen} />
      <TicketList />
    </div>
    <ComponentLab />
  </main>
  <Footer />
</div>

<FilterSheet bind:open={filtersOpen} />

<style>
  .page {
    width: min(var(--column), calc(100% - 2 * var(--gutter)));
    margin: 0 auto;
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
    padding-bottom: var(--gap);
  }

  .results-block {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .skip {
    position: absolute;
    left: 16px;
    top: -100px;
    z-index: 100;
    padding: 10px 16px;
    border-radius: var(--r-pill);
    background: var(--ink);
    color: var(--bg);
    font-weight: 600;
    text-decoration: none;
  }

  .skip:focus {
    top: 12px;
  }

  @media (max-width: 767px) {
    .results-block {
      gap: 10px;
    }
  }
</style>
