import { memo, useDeferredValue, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { getAirline, listAirlines, type AssetType } from 'soaring-symbols'
import { MARKS_BASE_URL, THEME_COLORS, UNPKG_BASE_URL } from '../app-config'
import { planMark, readableTextOn, searchAirlines, type MarkVariant, type Surface } from '../core'
import { useI18n } from '../i18n/i18n-context'
import { VERSIONS } from '../lib/versions'
import { ErrorBoundary } from './ErrorBoundary'
import { AirlineMark, AllianceMark } from './Mark'
import styles from './ComponentLab.module.css'

const TYPES: readonly AssetType[] = ['icon', 'logo', 'logo-stacked', 'tail']
const VARIANTS: readonly MarkVariant[] = ['color', 'mono', 'dark']
const SIZES = ['16', '24', '32', '48', '64', '96', '128', '4rem', 'clamp(48px, 12vw, 112px)'] as const
const BASES = {
  default: { label: MARKS_BASE_URL ? 'VITE_MARKS_BASE_URL' : 'jsDelivr', url: undefined },
  unpkg: { label: 'unpkg', url: UNPKG_BASE_URL },
} as const
type BaseKey = keyof typeof BASES

const SPECIMEN_BG: Record<Surface, string> = { dark: THEME_COLORS.dark, light: '#ffffff' }
const COPIED_MS = 1500

const toSize = (s: string): number | string => (/^\d+$/.test(s) ? Number(s) : s)

function Specimen({
  surface,
  caption,
  children,
}: {
  surface: Surface
  caption: string
  children: ReactNode
}) {
  return (
    <figure className={styles.specimen} data-surface={surface} style={{ background: SPECIMEN_BG[surface] }}>
      <div className={styles.specimenMark}>{children}</div>
      <figcaption className={`${styles.specimenCaption} mono`}>{caption}</figcaption>
    </figure>
  )
}

function Control({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className={styles.control}>
      <span className={`${styles.controlName} mono`}>{name}</span>
      {children}
    </label>
  )
}

export const ComponentLab = memo(function ComponentLab() {
  const { t, l, fmt } = useI18n()
  const searchId = useId()
  const [airline, setAirline] = useState('VN')
  const [type, setType] = useState<AssetType>('logo-stacked')
  const [variant, setVariant] = useState<MarkVariant>('dark')
  const [size, setSize] = useState<string>('96')
  const [color, setColor] = useState('#ffffff')
  const [since, setSince] = useState<number | undefined>(undefined)
  const [base, setBase] = useState<BaseKey>('default')
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [copied, setCopied] = useState(false)
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const catalogSize = useMemo(() => listAirlines().length, [])
  const matches = useMemo(() => searchAirlines(deferredQuery, 12), [deferredQuery])

  const entry = getAirline(airline)
  const history = entry?.history?.map((h) => h.since) ?? []
  const activeSince = since !== undefined && history.includes(since) ? since : undefined
  const baseUrl = BASES[base].url
  const surface: Surface =
    variant === 'dark' ? 'dark' : variant === 'mono' && readableTextOn(color) === '#000000' ? 'dark' : 'light'
  const plan = planMark({ kind: 'airline', query: airline, type, variant, surface, since: activeSince })
  const sizeValue = toSize(size)
  const code = entry?.iata ?? airline

  const snippet = [
    `<AirlineLogo airline="${code}"`,
    type !== 'icon' && `type="${type}"`,
    variant !== 'color' && `variant="${variant}"`,
    typeof sizeValue === 'number' ? `size={${sizeValue}}` : `size="${sizeValue}"`,
    variant === 'mono' && `color="${color}"`,
    activeSince !== undefined && `since={${activeSince}}`,
    baseUrl && `baseUrl="${baseUrl}"`,
    `fallback={<CodeBadge code="${code}" />}`,
    '/>',
  ]
    .filter(Boolean)
    .join(' ')

  const status = plan.missing
    ? t('labMissingFile', { type: `${type}${variant === 'color' ? '' : `-${variant}`}` })
    : plan.tile
      ? t('noteLightTile')
      : null

  const copy = () => {
    void navigator.clipboard?.writeText(snippet).then(() => {
      clearTimeout(copiedTimer.current)
      setCopied(true)
      copiedTimer.current = setTimeout(() => setCopied(false), COPIED_MS)
    })
  }

  return (
    <section className={styles.lab} aria-labelledby={`${searchId}-title`}>
      <div className={styles.head}>
        <h2 id={`${searchId}-title`} className={styles.title}>
          {t('labTitle')}
        </h2>
        <span className={`${styles.version} mono`}>
          {`${VERSIONS.components.name} ${VERSIONS.components.version}`}
        </span>
        <span className={styles.spacer} />
        <input
          id={searchId}
          className={styles.search}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('labSearchPlaceholder', { n: fmt.number(catalogSize) })}
          aria-label={l('labSearchLabel')}
          aria-controls={`${searchId}-results`}
          autoComplete="off"
        />
      </div>
      <p className={styles.intro}>{t('labIntro')}</p>

      <div id={`${searchId}-results`} aria-live="polite">
        {deferredQuery.trim() !== '' &&
          (matches.length ? (
            <ul className={styles.results} style={{ opacity: query !== deferredQuery ? 0.6 : 1 }}>
              {matches.map((a) => (
                <li key={a.slug}>
                  <button
                    type="button"
                    className={styles.result}
                    aria-pressed={a.iata === code}
                    onClick={() => {
                      setAirline(a.iata_duplicate ? a.slug : a.iata)
                      setSince(undefined)
                    }}
                  >
                    <AirlineMark airline={a.slug} size={20} alt="" />
                    <span className={styles.resultName}>{a.name}</span>
                    <span className="mono">{a.iata}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.noResults}>{t('labNoResults', { query: deferredQuery })}</p>
          ))}
      </div>

      <div className={styles.controls}>
        <Control name="airline">
          <span className={`${styles.fixed} mono`}>{code}</span>
        </Control>
        <Control name={t('labType')}>
          <select value={type} onChange={(e) => setType(e.target.value as AssetType)}>
            {TYPES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Control>
        <Control name={t('labVariant')}>
          <select value={variant} onChange={(e) => setVariant(e.target.value as MarkVariant)}>
            {VARIANTS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Control>
        <Control name={t('labSize')}>
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            {SIZES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Control>
        <Control name={t('labColor')}>
          <input
            type="color"
            value={color}
            disabled={variant !== 'mono'}
            onChange={(e) => setColor(e.target.value)}
            title={variant !== 'mono' ? 'variant="mono" only' : color}
          />
        </Control>
        <Control name={t('labSince')}>
          <select
            value={activeSince ?? ''}
            disabled={!history.length}
            onChange={(e) => setSince(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">–</option>
            {history.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Control>
        <Control name={t('labBaseUrl')}>
          <select value={base} onChange={(e) => setBase(e.target.value as BaseKey)}>
            {(Object.keys(BASES) as BaseKey[]).map((k) => (
              <option key={k} value={k}>
                {BASES[k].label}
              </option>
            ))}
          </select>
        </Control>
      </div>

      <div className={styles.previewRow}>
        <figure
          className={styles.preview}
          data-surface={surface}
          style={{ background: SPECIMEN_BG[surface] }}
          aria-label={l('labPreview')}
        >
          <ErrorBoundary
            key={snippet}
            fallback={(error) => (
              <p role="alert" className={styles.error}>
                {t('labError', { message: error.message })}
              </p>
            )}
          >
            <AirlineMark
              airline={airline}
              type={type}
              variant={variant}
              size={sizeValue}
              color={color}
              since={activeSince}
              baseUrl={baseUrl}
              surface={surface}
            />
          </ErrorBoundary>
          {status && (
            <figcaption className={`${styles.status} mono`} data-surface={surface}>
              {status}
            </figcaption>
          )}
        </figure>
        <div className={styles.codeBox}>
          <code className={styles.code}>{snippet}</code>
          <button
            type="button"
            className={styles.copy}
            onClick={copy}
          >
            {copied ? t('labCopied') : t('labCopy')}
          </button>
        </div>
      </div>

      <h3 className={styles.subhead}>{t('labSpecimens')}</h3>
      <div className={styles.specimens}>
        <Specimen surface="dark" caption="VN · logo-stacked · dark">
          <AirlineMark airline="VN" type="logo-stacked" variant="dark" size={96} surface="dark" />
        </Specimen>
        <Specimen surface="light" caption="VN · logo-stacked · color">
          <AirlineMark airline="VN" type="logo-stacked" variant="color" size={96} surface="light" />
        </Specimen>
        <Specimen surface="dark" caption="EY · logo · dark">
          <AirlineMark airline="EY" type="logo" variant="dark" size={96} surface="dark" />
        </Specimen>
        <Specimen surface="light" caption="CZ · tail">
          <AirlineMark airline="CZ" type="tail" size={72} surface="light" />
        </Specimen>
        <Specimen surface="light" caption="BR · tail">
          <AirlineMark airline="BR" type="tail" size={72} surface="light" />
        </Specimen>
        <Specimen surface="light" caption={`KE · ${t('labThenNow')} · 1984 / ${t('labCurrent')}`}>
          <span className={styles.pair}>
            <AirlineMark airline="KE" since={1984} size={56} surface="light" alt={`Korean Air ${t('labSinceYear', { year: 1984 })}`} />
            <AirlineMark airline="KE" size={56} surface="light" />
          </span>
        </Specimen>
        <Specimen surface="dark" caption="oneworld · dark → light tile">
          <AllianceMark alliance="oneworld" size={72} surface="dark" />
        </Specimen>
        <Specimen surface="dark" caption={`ZZ · ${t('labFallback').toLowerCase()}`}>
          <AirlineMark airline="ZZ" size={72} surface="dark" />
        </Specimen>
      </div>
      <p className={styles.note}>{t('labFallbackNote')}</p>
    </section>
  )
})
