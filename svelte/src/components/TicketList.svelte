<!--
  The results: keyed each with animate:flip (re-sort), in:fly / out:fade
  (filtering), "show N more", and the empty state.
-->
<script lang="ts">
  import { flip } from 'svelte/animate'
  import { fade, fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import { PLANE_PATH } from '../lib/icons'
  import { ms } from '../lib/motion'
  import { ticketTags } from '../lib/tags'
  import { t, tn } from '../state/i18n.svelte'
  import { INITIAL_VISIBLE, search } from '../state/search.svelte'
  import { phone } from '../state/viewport.svelte'
  import TicketCard from './TicketCard.svelte'
</script>

<section id="results" class="results" aria-label={tn('flights', search.filtered.length)} tabindex="-1">
  {#if search.sorted.length === 0}
    <div class="empty" in:fade={{ duration: ms(200) }}>
      <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="var(--soft)" />
        <path transform="translate(12 12)" fill="var(--accent)" d={PLANE_PATH} />
      </svg>
      <h2>{t('emptyTitle')}</h2>
      <p>{t('emptyBody')}</p>
      <button type="button" onclick={() => search.resetFilters()}>{t('resetFilters')}</button>
    </div>
  {:else}
    <ol class="list">
      {#each search.shown as it (it.id)}
        <li
          animate:flip={{ duration: ms(350), easing: cubicOut }}
          in:fly={{ y: 16, duration: ms(150), easing: cubicOut }}
          out:fade={{ duration: ms(150) }}
        >
          <TicketCard {it} tags={ticketTags(it, search.summary, phone.current ? 1 : 2)} />
        </li>
      {/each}
    </ol>

    {#if search.sorted.length > INITIAL_VISIBLE}
      <button type="button" class="more" onclick={() => (search.showAll = !search.showAll)}>
        {search.showAll ? t('showLess') : tn('showMore', search.sorted.length - INITIAL_VISIBLE)}
      </button>
    {/if}
  {/if}
</section>

<style>
  .results {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    outline: none;
    /* clear the sticky filter bar when jumped to */
    scroll-margin-top: 150px;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
  }

  .more {
    min-height: 44px;
    padding: 0 26px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
    color: var(--accent-text);
    font-weight: 600;
    box-shadow: var(--shadow);
  }

  .more:hover {
    border-color: var(--accent-text);
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 48px 24px;
    border-radius: var(--r-ticket);
    background: var(--card);
    box-shadow: var(--shadow);
    text-align: center;
  }

  .empty h2 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 22px;
  }

  .empty p {
    color: var(--muted);
  }

  .empty button {
    min-height: 44px;
    margin-top: 6px;
    padding: 0 22px;
    border: 0;
    border-radius: var(--r-pill);
    background: var(--accent-solid);
    color: var(--on-accent);
    font-weight: 700;
  }

  @media (max-width: 767px) {
    .list {
      gap: 14px;
    }
  }
</style>
