import { memo, use, useEffect, useRef, type ReactNode } from 'react'
import type { DayPrice, IsoDate } from '../core'
import { useI18n } from '../i18n/i18n-context'
import styles from './DateStrip.module.css'

/** The strip's frame and legend, shared by the loaded strip and its skeleton so nothing shifts. */
function Frame({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className={styles.wrap}>
      {children}
      <p className={styles.legend} aria-hidden="true">
        <span className={styles.legendIcon}>
          <span />
          <span />
          <span />
        </span>
        {t('priceLegend')}
      </p>
    </div>
  )
}

/** Seven days with their lowest fare; suspends on `days` (use + Suspense). */
export const DateStrip = memo(function DateStrip({
  days: daysPromise,
  selected,
  onSelect,
}: {
  days: Promise<readonly DayPrice[]>
  selected: IsoDate
  onSelect(date: IsoDate): void
}) {
  const days = use(daysPromise)
  const { t, fmt } = useI18n()
  const ref = useRef<HTMLDivElement>(null)

  // On the iPhone scroller, bring the selected day into view
  useEffect(() => {
    const strip = ref.current
    const day = strip?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!strip || !day || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollTo({ left: day.offsetLeft - (strip.clientWidth - day.offsetWidth) / 2 })
  }, [selected])

  return (
    <Frame>
      <div ref={ref} className={styles.strip} role="group" aria-label={t('dateStripLabel')} id="date-strip">
        {days.map((d) => {
          const hint = d.cheapest
            ? t('cheapestOfWeek')
            : d.aboveCheapestPct !== null
              ? t('vsCheapest', { pct: d.aboveCheapestPct })
              : ''
          const description = [
            fmt.date(d.date, 'long'),
            d.min ? t('fromPrice', { price: fmt.price(d.min) }) : t('noFlightsThatDay'),
            hint,
          ]
            .filter(Boolean)
            .join(', ')
          return (
            <button
              key={d.date}
              type="button"
              className={styles.day}
              aria-pressed={d.date === selected}
              aria-label={description}
              title={hint || undefined}
              disabled={!d.min}
              data-cheapest={d.cheapest || undefined}
              onClick={() => onSelect(d.date)}
            >
              <span className={styles.top}>
                <span className={styles.date}>{fmt.date(d.date, 'short')}</span>
                {d.cheapest && <span className={styles.low}>{t('lowTag')}</span>}
              </span>
              <span className={styles.bottom}>
                <span className={`${styles.price} mono`}>{d.min ? fmt.priceCompact(d.min) : '–'}</span>
                {d.min && (
                  <span className={styles.track} aria-hidden="true">
                    <span className={styles.fill} style={{ height: `${15 + Math.round(d.level * 85)}%` }} />
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </Frame>
  )
})

/** The same frame, legend and day boxes as the loaded strip, with placeholder content. */
export function DateStripSkeleton() {
  const { t } = useI18n()
  return (
    <Frame>
      <div className={styles.strip} aria-busy="true" aria-label={t('loading')}>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={`${styles.day} ${styles.skeleton}`} aria-hidden="true">
            <span className={styles.top}>
              <span className={styles.date}>&nbsp;</span>
            </span>
            <span className={styles.bottom}>
              <span className={`${styles.price} mono`}>&nbsp;</span>
              <span className={styles.track} />
            </span>
          </span>
        ))}
      </div>
    </Frame>
  )
}
