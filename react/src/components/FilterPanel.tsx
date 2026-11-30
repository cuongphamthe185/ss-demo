import { useId, useMemo, useState, type ReactNode } from 'react'
import {
  airlineName,
  airportShortName,
  BAND_KEYS,
  filterOptions,
  formatBand,
  ORIGIN,
  stopsLabel,
  type Filters,
  type Itinerary,
  type Price,
} from '../core'
import { useI18n } from '../i18n/i18n-context'
import { isIncluded, type FilterAction } from '../lib/filters-reducer'
import { AirlineMark, AllianceMark } from './Mark'
import styles from './FilterPanel.module.css'

export interface FilterPanelProps {
  variant: 'sidebar' | 'sheet'
  /** The unfiltered itineraries of the day (the options and the lowest fare per stop count). */
  list: readonly Itinerary[]
  filters: Filters
  onAction(action: FilterAction): void
  /** Rendered after the title (the sheet's close button). */
  titleExtra?: ReactNode
  titleId?: string
}

function lowestByStops(list: readonly Itinerary[]): Map<number, Price> {
  const map = new Map<number, Price>()
  for (const it of list) {
    const cur = map.get(it.stops)
    if (!cur || it.price.usd < cur.usd) map.set(it.stops, it.price)
  }
  return map
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{title}</legend>
      {children}
    </fieldset>
  )
}

/** A range that updates its label at once and reports the value through `onCommit`. */
function RangeFilter({
  title,
  min,
  max,
  step,
  value,
  format,
  onCommit,
}: {
  title: string
  min: number
  max: number
  step: number
  value: number | null
  format(v: number): string
  onCommit(v: number | null): void
}) {
  const { t } = useI18n()
  const id = useId()
  // Local value so the thumb moves at once while the filter update runs in a transition;
  // it follows the prop when that changes from outside (reset, another day)
  const external = value ?? max
  const [local, setLocal] = useState(external)
  const [seen, setSeen] = useState(external)
  if (external !== seen) {
    setSeen(external)
    setLocal(external)
  }
  const disabled = max <= min
  const current = Math.min(Math.max(local, min), max)
  const text = current >= max ? t('noLimit') : t('upTo', { value: format(current) })
  return (
    <Group title={title}>
      <input
        id={id}
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        aria-valuetext={text}
        onChange={(e) => {
          const v = Number(e.target.value)
          setLocal(v)
          onCommit(v >= max ? null : v)
        }}
      />
      <div className={styles.rangeLabels} aria-hidden="true">
        <span className="mono">{format(min)}</span>
        <span className={`mono ${styles.rangeValue}`}>{text}</span>
      </div>
    </Group>
  )
}

export function FilterPanel({
  variant,
  list,
  filters,
  onAction,
  titleExtra,
  titleId,
}: FilterPanelProps) {
  const { t, fmt, locale } = useI18n()
  const sheet = variant === 'sheet'
  const options = useMemo(() => filterOptions(list), [list])
  const stopValues = useMemo(() => options.stops.map((s) => s.value), [options])
  const arrivalValues = useMemo(() => options.arrivalAirports.map((a) => a.value), [options])
  const airlineValues = useMemo(() => options.airlines.map((a) => a.code), [options])
  const stopPrices = useMemo(() => lowestByStops(list), [list])

  // Checklist (sidebar) or chip (sheet) for an option that starts ticked
  const check = (
    key: string,
    checked: boolean,
    onToggle: () => void,
    content: ReactNode,
    aside?: ReactNode,
  ) =>
    sheet ? (
      <button
        key={key}
        type="button"
        className={styles.chip}
        aria-pressed={checked}
        onClick={onToggle}
      >
        {content}
      </button>
    ) : (
      <label key={key} className={styles.checkRow}>
        <input type="checkbox" checked={checked} onChange={onToggle} />
        <span className={styles.checkLabel}>{content}</span>
        {aside !== undefined && <span className={styles.aside}>{aside}</span>}
      </label>
    )

  return (
    <div className={sheet ? styles.panelSheet : styles.panel}>
      <div className={styles.head}>
        <h2 id={titleId} className={styles.title}>
          {t('filters')}
        </h2>
        <button type="button" className={styles.reset} onClick={() => onAction({ type: 'reset' })}>
          {t('reset')}
          <span className="visually-hidden"> {t('filters')}</span>
        </button>
        {titleExtra}
      </div>

      <Group title={t('filterStops')}>
        <div className={sheet ? styles.chips : styles.list}>
          {options.stops.map(({ value }) => {
            const price = stopPrices.get(value)
            return check(
              String(value),
              isIncluded(filters.stops, value),
              () => onAction({ type: 'stops', value, all: stopValues }),
              stopsLabel(locale, value),
              <span className="mono">{price ? fmt.priceCompact(price) : '–'}</span>,
            )
          })}
        </div>
      </Group>

      <Group title={t('filterArriveAt')}>
        <div className={sheet ? styles.chips : styles.list}>
          {options.arrivalAirports.map(({ value, count }) =>
            check(
              value,
              isIncluded(filters.arrivalAirports, value),
              () => onAction({ type: 'arrival', value, all: arrivalValues }),
              <>
                {airportShortName(value, locale)} · <span className="mono">{value}</span>
              </>,
              <span className="mono">{count}</span>,
            ),
          )}
        </div>
      </Group>

      <Group title={t('filterAirlines')}>
        <div className={sheet ? styles.chips : styles.list}>
          {options.airlines.map(({ code, minPrice }) =>
            check(
              code,
              isIncluded(filters.airlines, code),
              () => onAction({ type: 'airline', value: code, all: airlineValues }),
              <>
                <AirlineMark airline={code} size={sheet ? 14 : 20} alt="" />
                <span className={styles.ellipsis}>{airlineName(code)}</span>
              </>,
              <span className="mono">{fmt.priceCompact(minPrice)}</span>,
            ),
          )}
        </div>
      </Group>

      <Group title={t('filterAlliance')}>
        <div className={styles.chips}>
          {options.alliances.map(({ value }) => (
            <button
              key={value}
              type="button"
              className={`${styles.chip} ${styles.pill}`}
              aria-pressed={filters.alliances.includes(value)}
              onClick={() => onAction({ type: 'alliance', value })}
            >
              <AllianceMark alliance={value} size={sheet ? 14 : 16} alt="" />
              {value}
            </button>
          ))}
        </div>
      </Group>

      <Group title={t('filterDeparture', { airport: ORIGIN })}>
        <div className={styles.chips}>
          {options.departBands.map(({ value }) => (
            <button
              key={value}
              type="button"
              className={`${styles.chip} mono`}
              aria-pressed={filters.departBands.includes(value)}
              aria-label={`${formatBand(value)} · ${t(BAND_KEYS[value])}`}
              title={t(BAND_KEYS[value])}
              onClick={() => onAction({ type: 'band', value })}
            >
              {formatBand(value)}
            </button>
          ))}
        </div>
      </Group>

      <RangeFilter
        title={t('filterMaxPrice')}
        min={options.priceUsd.min}
        max={options.priceUsd.max}
        step={1}
        value={filters.maxPriceUsd}
        format={fmt.usd}
        onCommit={(value) => onAction({ type: 'maxPrice', value })}
      />

      <RangeFilter
        title={t('filterMaxDuration')}
        min={options.durationMin.min}
        max={options.durationMin.max}
        step={5}
        value={filters.maxDurationMin}
        format={fmt.duration}
        onCommit={(value) => onAction({ type: 'maxDuration', value })}
      />
    </div>
  )
}
