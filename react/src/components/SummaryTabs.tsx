import { airlineName, stopsLabel, type Itinerary, type SortKey, type Summary } from '../core'
import { useI18n } from '../i18n/i18n-context'
import styles from './SummaryTabs.module.css'

const TABS = [
  { key: 'best', sort: 'best', label: 'summaryBest', tone: 'accent' },
  { key: 'cheapest', sort: 'price', label: 'summaryCheapest', tone: 'ok' },
  { key: 'fastest', sort: 'duration', label: 'summaryFastest', tone: 'warn' },
] as const

/** Best / Cheapest / Fastest; a click sorts the list by it. */
export function SummaryTabs({
  summary,
  sort,
  onSort,
}: {
  summary: Summary
  sort: SortKey
  onSort(key: SortKey): void
}) {
  const { t, fmt, locale } = useI18n()
  const detail = (it: Itinerary) =>
    [
      fmt.duration(it.totalMin),
      stopsLabel(locale, it.stops).toLowerCase(),
      airlineName(it.carriers[0]),
    ].join(' · ')

  return (
    <div className={styles.tabs} role="group" aria-label={t('summaryLabel')}>
      {TABS.map((tab) => {
        const it = summary[tab.key]
        return (
          <button
            key={tab.key}
            type="button"
            className={styles.tab}
            data-tone={tab.tone}
            aria-pressed={sort === tab.sort}
            disabled={!it}
            onClick={() => onSort(tab.sort)}
          >
            <span className={styles.label}>{t(tab.label)}</span>
            <span className={`${styles.price} mono`}>
              {it ? (
                <>
                  <span className={styles.full}>{fmt.price(it.price)}</span>
                  <span className={styles.compact}>{fmt.priceCompact(it.price)}</span>
                </>
              ) : (
                '–'
              )}
            </span>
            {it && <span className={styles.detail}>{detail(it)}</span>}
          </button>
        )
      })}
    </div>
  )
}
