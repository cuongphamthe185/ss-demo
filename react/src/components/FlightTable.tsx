import { useCallback, useMemo, useState } from 'react'
import { INITIAL_ROWS } from '../app-config'
import type { Itinerary, Summary } from '../core'
import { useI18n } from '../i18n/i18n-context'
import { tagsById } from '../lib/tags'
import { FlightRow } from './FlightRow'
import styles from './FlightTable.module.css'

const NO_TAGS: readonly never[] = []

// The row's parts, made once so the memoized rows get the same children every render
const ROW_PARTS = (
  <>
    <FlightRow.Summary />
    <FlightRow.Detail />
  </>
)

export function FlightTable({
  list,
  summary,
  onReset,
}: {
  list: readonly Itinerary[]
  summary: Summary
  onReset(): void
}) {
  const { t, tn } = useI18n()
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set())
  const [showAll, setShowAll] = useState(false)
  const tags = useMemo(() => tagsById(list, summary), [list, summary])
  const toggle = useCallback(
    (id: string) =>
      setExpanded((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      }),
    [],
  )

  if (!list.length) {
    return (
      <div className={styles.empty} role="status">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="18" cy="18" r="11" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M26 26l8 8M13 18h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h3 className={styles.emptyTitle}>{t('emptyTitle')}</h3>
        <p className={styles.emptyBody}>{t('emptyBody')}</p>
        <button type="button" className={styles.emptyButton} onClick={onReset}>
          {t('resetFilters')}
        </button>
      </div>
    )
  }

  const visible = showAll ? list : list.slice(0, INITIAL_ROWS)
  const hidden = list.length - visible.length

  return (
    <div className={styles.table}>
      <div className={styles.header} aria-hidden="true">
        <span style={{ gridArea: 'airline' }}>{t('colAirline')}</span>
        <span style={{ gridArea: 'depart' }}>{t('colDepart')}</span>
        <span style={{ gridArea: 'duration' }}>{t('colDuration')}</span>
        <span style={{ gridArea: 'arrive' }}>{t('colArrive')}</span>
        <span className={styles.hAlliance} style={{ gridArea: 'alliance' }}>
          {t('colAlliance')}
        </span>
        <span style={{ gridArea: 'price', textAlign: 'right' }}>{t('colPrice')}</span>
      </div>
      <ul className={styles.rows}>
        {visible.map((it) => (
          <FlightRow
            key={it.id}
            itinerary={it}
            tags={tags.get(it.id) ?? NO_TAGS}
            expanded={expanded.has(it.id)}
            onToggle={toggle}
          >
            {ROW_PARTS}
          </FlightRow>
        ))}
      </ul>
      {list.length > INITIAL_ROWS && (
        <div className={styles.more}>
          <button type="button" className={styles.moreButton} onClick={() => setShowAll((v) => !v)}>
            {hidden > 0 ? tn('showMore', hidden) : t('showLess')}
          </button>
        </div>
      )}
    </div>
  )
}
