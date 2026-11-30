<script lang="ts">
  import type { Locale } from '../core'
  import { SIBLING_URL } from '../app-config'
  import { i18n, t } from '../state/i18n.svelte'
  import { theme } from '../state/theme.svelte'

  const LOCALES: readonly Locale[] = ['vi', 'en']
</script>

<header class="topbar">
  <a class="brand" href="#top" aria-label={t('brandSvelte')}>
    <span class="glyph" aria-hidden="true">S</span>
    <span class="name">{t('brandSvelte')}</span>
  </a>

  <span class="badge">{t('builtWithSvelte')}</span>

  <div class="lang" role="group" aria-label={t('language')}>
    {#each LOCALES as l (l)}
      <button
        type="button"
        aria-pressed={i18n.locale === l}
        lang={l}
        aria-label={l === 'vi' ? t('langNameVi') : t('langNameEn')}
        onclick={() => i18n.set(l)}
      >
        {l === 'vi' ? t('langVi') : t('langEn')}
      </button>
    {/each}
  </div>

  <button
    type="button"
    class="theme"
    aria-label={theme.dark ? t('switchToLight') : t('switchToDark')}
    onclick={() => theme.toggle()}
  >
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      {#if theme.dark}
        <path fill="currentColor" d="M6.2 1.3a6.7 6.7 0 1 0 8.5 8.5A5.6 5.6 0 0 1 6.2 1.3z" />
      {:else}
        <circle cx="8" cy="8" r="3.2" fill="currentColor" />
        <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3" />
        </g>
      {/if}
    </svg>
    <span>{theme.dark ? t('themeDark') : t('themeLight')}</span>
  </button>

  {#if SIBLING_URL}
    <a
      class="sibling"
      href={SIBLING_URL}
      target="_blank"
      rel="noopener"
      aria-label={t('siblingLinkLabel', { framework: 'React' })}
    >
      {t('seeReactVersion')}
    </a>
  {/if}
</header>

<style>
  .topbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 20px 0;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-right: auto;
    color: var(--ink);
    text-decoration: none;
    min-height: 44px;
  }

  .glyph {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: var(--accent);
    color: #fff;
    font-family: var(--font-display);
    font-style: italic;
    font-weight: 700;
    font-size: 20px;
    line-height: 1;
  }

  .name {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 20px;
    letter-spacing: -0.01em;
  }

  .badge {
    padding: 5px 12px;
    border-radius: var(--r-pill);
    background: var(--soft);
    color: var(--accent-text);
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }

  .lang {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
  }

  .lang button {
    min-width: 40px;
    min-height: 32px;
    padding: 0 12px;
    border: 0;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
    transition: background-color 160ms ease, color 160ms ease;
  }

  .lang button[aria-pressed='true'] {
    background: var(--accent-solid);
    color: var(--on-accent);
  }

  .theme {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
  }

  .sibling {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    padding: 0 6px;
    color: var(--muted);
    font-size: 12px;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
  }

  .sibling:hover {
    color: var(--accent-text);
  }

  @media (max-width: 767px) {
    .topbar {
      padding: 14px 0;
      gap: 8px;
    }
    .badge,
    .sibling {
      display: none;
    }
    .name {
      font-size: 18px;
    }
    .lang {
      padding: 0;
    }
    .lang button {
      min-height: 44px;
      min-width: 44px;
      padding: 0 10px;
    }
    .theme {
      min-height: 44px;
    }
    .theme span {
      display: none;
    }
    .theme {
      width: 44px;
      justify-content: center;
      padding: 0;
    }
  }
</style>
