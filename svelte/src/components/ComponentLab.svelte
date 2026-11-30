<!--
  Component Lab: fixed specimens, then a playground whose controls
  (bind:group / bind:value) drive one mark and the matching snippet. The
  preview sits in a <svelte:boundary> since a bad prop throws at render.
-->
<script lang="ts">
  import { onDestroy } from 'svelte'
  import { getAirline, listAirlines, type AssetType } from 'soaring-symbols'
  import { hasAsset, planMark, searchAirlines, type MarkVariant, type Surface } from '../core'
  import { UNPKG_BASE_URL, VERSIONS } from '../app-config'
  import type { ExtraKey } from '../lib/extra-messages'
  import { t, x } from '../state/i18n.svelte'
  import { theme } from '../state/theme.svelte'
  import Mark from './Mark.svelte'

  const AIRLINE_COUNT = listAirlines().length
  const TYPES: readonly AssetType[] = ['icon', 'logo', 'logo-stacked', 'tail']
  const VARIANTS: readonly MarkVariant[] = ['color', 'mono', 'dark']
  const CSS_SIZE = 'clamp(72px, 18vw, 144px)'

  type Cdn = 'default' | 'unpkg'
  const CDNS: readonly Cdn[] = ['default', 'unpkg']
  const SURFACES: Readonly<Record<Surface, ExtraKey>> = { light: 'labLight', dark: 'labDark' }

  type Specimen = {
    airline: string
    type: AssetType
    size: number
    label: string
    since?: number
  }

  const SPECIMENS: readonly Specimen[] = [
    { airline: 'VN', type: 'logo-stacked', size: 96, label: 'VN · logo-stacked' },
    { airline: 'EY', type: 'logo', size: 96, label: 'EY · logo' },
    { airline: 'CZ', type: 'tail', size: 80, label: 'CZ · tail' },
    { airline: 'BR', type: 'tail', size: 80, label: 'BR · tail' },
    { airline: 'ZZ', type: 'icon', size: 64, label: 'ZZ · fallback' },
  ]

  // Playground state
  let query = $state('')
  let code = $state('CZ')
  let type = $state<AssetType>('tail')
  let variant = $state<MarkVariant>('color')
  let size = $state(96)
  let cssSize = $state(false)
  let passColor = $state(true)
  let color = $state('#ff3e00')
  let since = $state('')
  let cdn = $state<Cdn>('default')
  let surface = $state<Surface>(theme.dark ? 'dark' : 'light')
  let copied = $state(false)

  const airline = $derived(getAirline(code))
  const results = $derived(searchAirlines(query, 8))
  const years = $derived(airline?.history?.map((h) => h.since) ?? [])
  const sinceYear = $derived(since && years.includes(Number(since)) ? Number(since) : undefined)
  const sizeValue = $derived<number | string>(cssSize ? CSS_SIZE : size)
  const colorValue = $derived(variant === 'mono' && passColor ? color : undefined)
  const baseUrl = $derived(cdn === 'unpkg' ? UNPKG_BASE_URL : undefined)
  // What the preview's Mark will show (same plan as inside Mark)
  const plan = $derived(
    planMark({ kind: 'airline', query: airline?.slug ?? code, type, variant, surface, since: sinceYear }),
  )

  const snippet = $derived.by(() => {
    const props = [`airline="${airline?.iata ?? code}"`]
    if (type !== 'icon') props.push(`type="${type}"`)
    if (variant !== 'color') props.push(`variant="${variant}"`)
    props.push(typeof sizeValue === 'number' ? `size={${sizeValue}}` : `size="${sizeValue}"`)
    if (colorValue) props.push(`color="${colorValue}"`)
    if (sinceYear) props.push(`since={${sinceYear}}`)
    if (baseUrl) props.push(`baseUrl="${baseUrl}"`)
    return `<AirlineLogo ${props.join(' ')}>\n  {#snippet fallback()}<CodeBadge code="${airline?.iata ?? code}" />{/snippet}\n</AirlineLogo>`
  })

  function pick(next: string) {
    code = next
    query = ''
    since = ''
  }

  let copiedTimer: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(copiedTimer))

  async function copy() {
    clearTimeout(copiedTimer)
    try {
      await navigator.clipboard.writeText(snippet)
      copied = true
      copiedTimer = setTimeout(() => (copied = false), 1600)
    } catch {
      copied = false
    }
  }
</script>

<section class="lab" aria-labelledby="lab-title">
  <header class="lab-head">
    <h2 id="lab-title">{t('labTitle')}</h2>
    <span class="version">@soaring-symbols/svelte {VERSIONS.marks}</span>
  </header>
  <p class="intro">{x('labIntroLong')}</p>

  <h3 class="sub">{t('labSpecimens')}</h3>
  <ul class="specimens">
    {#each SPECIMENS as s (s.label)}
      <li class="specimen">
        <div class="stage">
          <Mark airline={s.airline} type={s.type} size={s.size} />
        </div>
        <p class="caption">{s.label}</p>
      </li>
    {/each}
    <li class="specimen wide">
      <div class="stage pair">
        <figure>
          <Mark airline="KE" since={1984} size={64} />
          <figcaption>{x('labThen', { year: 1984 })}</figcaption>
        </figure>
        <span class="to" aria-hidden="true">→</span>
        <figure>
          <Mark airline="KE" size={64} />
          <figcaption>{x('labNow')}</figcaption>
        </figure>
      </div>
      <p class="caption">KE · since · {t('labThenNow')}</p>
    </li>
  </ul>

  <h3 class="sub">{x('labPlayground')}</h3>
  <div class="playground">
    <div class="controls">
      <div class="search">
        <label for="lab-search">{t('labAirline')}: <strong>{airline?.name ?? code}</strong></label>
        <input
          id="lab-search"
          type="search"
          autocomplete="off"
          placeholder={t('labSearchPlaceholder', { n: AIRLINE_COUNT })}
          bind:value={query}
        />
        {#if query.trim()}
          {#if results.length}
            <ul class="results" aria-label={x('labResults')}>
              {#each results as a (a.slug)}
                <li>
                  <button type="button" onclick={() => pick(a.slug)}>
                    <Mark airline={a.slug} size={20} alt="" />
                    <span>{a.name}</span>
                    <span class="codes">{a.iata}</span>
                  </button>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="none">{t('labNoResults', { query: query.trim() })}</p>
          {/if}
        {/if}
      </div>

      <fieldset>
        <legend>{t('labType')}</legend>
        <div class="options">
          {#each TYPES as v (v)}
            <label class="option" class:missing={airline && !hasAsset(airline, v)}>
              <input type="radio" name="lab-type" value={v} bind:group={type} />
              {v}
            </label>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('labVariant')}</legend>
        <div class="options">
          {#each VARIANTS as v (v)}
            <label class="option">
              <input type="radio" name="lab-variant" value={v} bind:group={variant} />
              {v}
            </label>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('labSize')}</legend>
        <div class="options">
          <input
            class="range"
            type="range"
            min="24"
            max="160"
            step="4"
            bind:value={size}
            disabled={cssSize}
            aria-label={t('labSize')}
          />
          <span class="value tabular">{cssSize ? '' : `${size}px`}</span>
          <label class="option">
            <input type="checkbox" bind:checked={cssSize} />
            {x('labCssSize')}
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('labColor')} <span class="hint">(variant="mono")</span></legend>
        <div class="options">
          <input type="color" bind:value={color} disabled={variant !== 'mono' || !passColor} aria-label={t('labColor')} />
          <label class="option">
            <input type="checkbox" bind:checked={passColor} disabled={variant !== 'mono'} />
            {x('labPassColor')}
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('labSince')}</legend>
        <div class="options">
          <select bind:value={since} aria-label={t('labSince')}>
            <option value="">{t('labNone')}</option>
            {#each years as y (y)}
              <option value={String(y)}>{y}</option>
            {/each}
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('labBaseUrl')}</legend>
        <div class="options">
          {#each CDNS as v (v)}
            <label class="option">
              <input type="radio" name="lab-cdn" value={v} bind:group={cdn} />
              {v === 'default' ? x('labDefaultCdn') : v}
            </label>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend>{x('labSurface')}</legend>
        <div class="options">
          {#each Object.entries(SURFACES) as [v, label] (v)}
            <label class="option">
              <input type="radio" name="lab-surface" value={v} bind:group={surface} />
              {x(label)}
            </label>
          {/each}
        </div>
      </fieldset>
    </div>

    <div class="preview-col">
      <div class="preview" class:on-dark={surface === 'dark'}>
        <svelte:boundary>
          <Mark
            airline={airline?.slug ?? code}
            {type}
            {variant}
            surface={surface}
            size={sizeValue}
            color={colorValue}
            since={sinceYear}
            {baseUrl}
          />
          {#snippet failed(error, reset)}
            <div class="error">
              <p>{t('labError', { message: error instanceof Error ? error.message : String(error) })}</p>
              <button type="button" onclick={reset}>{t('reset')}</button>
            </div>
          {/snippet}
        </svelte:boundary>
      </div>
      <p class="status">
        {#if plan.missing}
          {t('labMissingFile', { type })} → fallback
        {:else if plan.reason === 'noDark'}
          variant="dark" → color
        {:else}
          {airline?.name}
        {/if}
      </p>

      <div class="code">
        <pre><code>{snippet}</code></pre>
        <button type="button" class="copy" onclick={copy}>{copied ? t('labCopied') : t('labCopy')}</button>
      </div>
    </div>
  </div>
</section>

<style>
  .lab {
    padding: 32px;
    border-radius: var(--r-hero);
    background: var(--card);
    box-shadow: var(--shadow);
  }

  .lab-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  h2 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 26px;
  }

  .version {
    padding: 4px 12px;
    border-radius: var(--r-pill);
    background: var(--soft);
    color: var(--accent-text);
    font-size: 12px;
    font-weight: 600;
  }

  .intro {
    margin-top: 8px;
    color: var(--muted);
  }

  .sub {
    margin: 24px 0 12px;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .specimens {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
  }

  .specimen {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 18px 10px 12px;
    border-radius: var(--r-tile);
    background: var(--specimen);
    border: 1px solid var(--line);
  }

  .specimen.wide {
    grid-column: span 2;
  }

  .stage {
    display: grid;
    place-items: center;
    min-height: 100px;
  }

  .pair {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .pair figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  .pair figcaption {
    color: var(--muted);
    font-size: 11px;
  }

  .to {
    color: var(--accent);
    font-size: 20px;
  }

  .caption {
    color: var(--muted);
    font-size: 11px;
    text-align: center;
  }

  .playground {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }

  .controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .search label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
  }

  .search input {
    width: 100%;
    min-height: 44px;
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--bg);
    color: var(--ink);
  }

  .results {
    margin-top: 6px;
    padding: 4px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--bg);
  }

  .results button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 4px 10px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--ink);
    text-align: left;
  }

  .results button:hover {
    background: var(--card);
  }

  .results span:nth-child(2) {
    flex: 1;
  }

  .codes,
  .none {
    color: var(--muted);
    font-size: 12px;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0;
    margin-bottom: 4px;
    font-family: var(--font-code);
    font-size: 12px;
    color: var(--accent-text);
  }

  .hint {
    color: var(--muted);
  }

  .options {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
  }

  .option {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 12px 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    font-size: 13px;
    cursor: pointer;
  }

  .option:has(input:checked) {
    border-color: var(--accent-text);
    background: var(--soft);
  }

  .option.missing {
    color: var(--muted);
    border-style: dashed;
  }

  .option input {
    margin: 0;
    accent-color: var(--accent-solid);
  }

  .range {
    flex: 1;
    min-width: 120px;
    accent-color: var(--accent-solid);
  }

  .value {
    min-width: 48px;
    font-size: 12px;
    color: var(--muted);
  }

  select,
  input[type='color'] {
    min-height: 36px;
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--bg);
    color: var(--ink);
  }

  input[type='color'] {
    width: 52px;
    padding: 2px 4px;
  }

  .preview-col {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .preview {
    display: grid;
    place-items: center;
    min-height: 220px;
    padding: 20px;
    border-radius: var(--r-tile);
    background: #ffffff;
    border: 1px solid var(--line);
    overflow: hidden;
  }

  .preview.on-dark {
    background: #1b1512;
  }

  .error {
    max-width: 32ch;
    color: #a12020;
    font-size: 12px;
    text-align: center;
  }

  .on-dark .error {
    color: #ffb4a6;
  }

  .error button {
    margin-top: 8px;
    min-height: 36px;
    padding: 0 14px;
    border: 1px solid currentColor;
    border-radius: var(--r-pill);
    background: transparent;
    color: inherit;
  }

  .status {
    color: var(--muted);
    font-family: var(--font-code);
    font-size: 12px;
    text-align: center;
  }

  .code {
    position: relative;
    border-radius: var(--r-block);
    background: var(--code-bg);
  }

  pre {
    margin: 0;
    padding: 16px 96px 16px 18px;
    overflow-x: auto;
    color: var(--code-ink);
    font-family: var(--font-code);
    font-size: 12px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .copy {
    position: absolute;
    top: 8px;
    right: 8px;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid rgba(255, 216, 201, 0.35);
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--code-ink);
    font-size: 12px;
  }

  @media (max-width: 1023px) {
    .playground {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 767px) {
    .lab {
      padding: 22px 16px;
      border-radius: 24px;
    }
    .specimens {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .option {
      min-height: 44px;
    }
    pre {
      padding: 48px 16px 16px;
    }
  }
</style>
