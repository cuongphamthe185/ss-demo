import { use, useCallback, useMemo, useState } from 'react'
import {
  applyFilters,
  countActiveFilters,
  sortItineraries,
  SORT_KEYS,
  summarize,
  type Filters,
  type IsoDate,
  type MessageKey,
  type SortKey,
} from '../core'
import { useI18n } from '../i18n/i18n-context'
import { loadItineraries } from '../lib/data'
import type { FilterAction } from '../lib/filters-reducer'
import { FilterPanel } from './FilterPanel'
import { FilterSheet } from './FilterSheet'
import { FlightTable } from './FlightTable'
import { SummaryTabs } from './SummaryTabs'
import styles from './Results.module.css'

const SORT_LABELS: Readonly<Record<SortKey, MessageKey>> = {
  best: 'sortBest',
  price: 'sortPrice',
  duration: 'sortDuration',
  departure: 'sortDeparture',
  arrival: 'sortArrival',
}

/** Summary tabs, toolbar and table for one day; suspends while the day loads. */
export function Results({
  date,
  filters,
  sort,
  pending,
  showSheetButton,
  onSort,
  onAction,
}: {
  date: IsoDate
  filters: Filters
  sort: SortKey
  pending: boolean
  /** Below 1024px the filters live in a bottom sheet. */
  showSheetButton: boolean
  onSort(key: SortKey): void
  onAction(action: FilterAction): void
}) {
  const all = use(loadItineraries(date))
  const { t, tn, l } = useI18n()
  const [sheetOpen, setSheetOpen] = useState(false)
  const filtered = useMemo(() => applyFilters(all, filters), [all, filters])
  const sorted = useMemo(() => sortItineraries(filtered, sort), [filtered, sort])
  const summary = useMemo(() => summarize(filtered), [filtered])
  const active = countActiveFilters(filters)
  const onReset = useCallback(() => onAction({ type: 'reset' }), [onAction])
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  return (
    <>
      <SummaryTabs summary={summary} sort={sort} onSort={onSort} />

      <div className={styles.toolbar}>
        <p className={styles.count} aria-live="polite" aria-atomic="true">
          {tn('flights', filtered.length)}
          {pending && <span className="visually-hidden"> · {t('updating')}</span>}
        </p>
        {showSheetButton && (
          <button
            type="button"
            className={styles.filtersButton}
            aria-haspopup="dialog"
            data-active={active > 0 || undefined}
            onClick={() => setSheetOpen(true)}
          >
            {active ? t('filtersWithCount', { n: active }) : t('filters')}
          </button>
        )}
        <label className={styles.sort}>
          <span className={styles.sortPrefix}>{t('sort')}:</span>
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value as SortKey)}
            title={l('sortLabel')}
          >
            {SORT_KEYS.map((key) => (
              <option key={key} value={key}>
                {t(SORT_LABELS[key])}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={pending ? `${styles.list} ${styles.dim}` : styles.list} aria-busy={pending}>
        <FlightTable
          key={date}
          list={sorted}
          summary={summary}
          onReset={onReset}
        />
      </div>

      {showSheetButton && (
        <FilterSheet
          open={sheetOpen}
          onClose={closeSheet}
          resultCount={filtered.length}
          list={all}
          filters={filters}
          onAction={onAction}
        />
      )}
    </>
  )
}

/** The sidebar filters (≥ 1024px), reading the same cached day. */
export function SidebarFilters({
  date,
  filters,
  onAction,
}: {
  date: IsoDate
  filters: Filters
  onAction(action: FilterAction): void
}) {
  const all = use(loadItineraries(date))
  return <FilterPanel variant="sidebar" list={all} filters={filters} onAction={onAction} />
}
