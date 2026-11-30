<script lang="ts">
  import {
    SIBLING_URL,
    SOARING_SYMBOLS_DISCLAIMER,
    SOARING_SYMBOLS_SITE,
    VERSIONS,
  } from '../app-config'
  import { t, x } from '../state/i18n.svelte'
  import Mark from './Mark.svelte'

  // One-color marks painted in the text color (variant="mono" + color)
  const MONO_ROW = ['VN', 'TK', 'QR', 'SQ', 'CX']
</script>

<footer class="footer">
  <div class="mono-row" aria-hidden="true">
    {#each MONO_ROW as code (code)}
      <Mark airline={code} variant="mono" color="currentColor" size={18} alt="" />
    {/each}
  </div>
  <p>{t('illustrativeData')}.</p>
  <p>{t('footerDisclaimer')}</p>
  <p class="links">
    <a href={SOARING_SYMBOLS_SITE} target="_blank" rel="noopener">{t('footerMarksBy')} · {t('footerSite')}</a>
    <a href={SOARING_SYMBOLS_DISCLAIMER} target="_blank" rel="noopener">{t('footerDisclaimerLink')}</a>
    {#if SIBLING_URL}
      <a href={SIBLING_URL} target="_blank" rel="noopener">{t('seeReactVersion')}</a>
    {/if}
  </p>
  <p class="versions tabular">
    @soaring-symbols/svelte {VERSIONS.marks} · soaring-symbols {VERSIONS.catalog} · {x('footerBuilt', {
      version: VERSIONS.svelte,
    })}
  </p>
</footer>

<style>
  .footer {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 0 40px;
    color: var(--muted);
    font-size: 12px;
  }

  .mono-row {
    display: flex;
    gap: 14px;
    margin-bottom: 6px;
    color: var(--muted);
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }

  .links a {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    font-weight: 500;
  }

  .versions {
    color: var(--ink);
    font-weight: 500;
  }

  @media (max-width: 767px) {
    .links a {
      min-height: 44px;
    }
  }
</style>
