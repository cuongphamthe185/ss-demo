import { Suspense, useCallback, useMemo, useReducer, useState, useTransition } from 'react'
import {
  defaultFilters,
  defaultSearchDate,
  FLIGHTS,
  ORIGIN,
  weekWindow,
  type IsoDate,
  type Locale,
  type SortKey,
} from './core'
import { ComponentLab } from './components/ComponentLab'
import { DateStrip, DateStripSkeleton } from './components/DateStrip'
import { Footer } from './components/Footer'
import { Results, SidebarFilters } from './components/Results'
import { RouteHeader } from './components/RouteHeader'
import { FiltersSkeleton, ResultsSkeleton } from './components/Skeleton'
import { TopBar } from './components/TopBar'
import { I18nProvider } from './i18n/I18nProvider'
import { useI18n } from './i18n/i18n-context'
import { loadDayPrices } from './lib/data'
import { filtersReducer, type FilterAction } from './lib/filters-reducer'
import { DESKTOP_QUERY, useMediaQuery } from './lib/use-media-query'
import { ThemeProvider } from './theme/ThemeProvider'
import styles from './App.module.css'

function FlightDeck() {
  const { t } = useI18n()
  const isDesktop = useMediaQuery(DESKTOP_QUERY, true)
  // The strip stays on the week of the default search; picking a day moves the selection
  const searchDate = useMemo(() => defaultSearchDate(), [])
  const week = useMemo(() => weekWindow(searchDate), [searchDate])
  const [date, setDate] = useState<IsoDate>(searchDate)
  const [filters, dispatch] = useReducer(filtersReducer, undefined, defaultFilters)
  const [sort, setSort] = useState<SortKey>('best')
  const [isPending, startTransition] = useTransition()

  const onAction = useCallback((action: FilterAction) => startTransition(() => dispatch(action)), [])
  const onSort = useCallback((key: SortKey) => startTransition(() => setSort(key)), [])
  const onDate = useCallback((next: IsoDate) => startTransition(() => setDate(next)), [])

  return (
    <>
      <title>{`${t('brandReact')} · ${ORIGIN} → London · React 19`}</title>
      <meta name="description" content={t('heroLead', { count: FLIGHTS.length })} />

      <a className="skip-link" href="#results">
        {t('skipToResults')}
      </a>
      <TopBar date={date} />

      <div className={styles.layout}>
        {isDesktop && (
          <aside className={styles.sidebar} aria-label={t('filters')}>
            <Suspense fallback={<FiltersSkeleton />}>
              <SidebarFilters date={date} filters={filters} onAction={onAction} />
            </Suspense>
          </aside>
        )}

        <main className={styles.main} id="results" tabIndex={-1}>
          <div className={styles.progress} data-active={isPending || undefined} aria-hidden="true" />
          <RouteHeader date={date} />
          <Suspense fallback={<DateStripSkeleton />}>
            <DateStrip days={loadDayPrices(week)} selected={date} onSelect={onDate} />
          </Suspense>
          <Suspense fallback={<ResultsSkeleton />}>
            <Results
              date={date}
              filters={filters}
              sort={sort}
              pending={isPending}
              showSheetButton={!isDesktop}
              onSort={onSort}
              onAction={onAction}
            />
          </Suspense>
          <ComponentLab />
        </main>
      </div>

      <Footer />
    </>
  )
}

export default function App({ locale }: { locale?: Locale }) {
  return (
    <ThemeProvider>
      <I18nProvider initial={locale}>
        <FlightDeck />
      </I18nProvider>
    </ThemeProvider>
  )
}
