import { memo } from 'react'
import type { IsoDate } from '../core'
import { useI18n } from '../i18n/i18n-context'
import { RouteCodes, RouteMeta } from './RouteMeta'
import styles from './RouteHeader.module.css'

function focusDateStrip() {
  const strip = document.getElementById('date-strip')
  const target = strip?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
  strip?.scrollIntoView({ block: 'nearest' })
  target?.focus()
}

export const RouteHeader = memo(function RouteHeader({ date }: { date: IsoDate }) {
  const { t, fmt } = useI18n()
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{t('routeTitle')}</h1>
      <p className={styles.subtitle}>
        {t('routeSubtitle', { date: fmt.date(date, 'long') })} · {t('perAdultInclTaxes')} ·{' '}
        <span className={styles.notice}>{t('illustrativeData')}</span>
      </p>

      {/* iPhone: compact route card */}
      <div className={styles.card}>
        <div>
          <p className={`${styles.cardRoute} mono`}>
            <RouteCodes arrowClassName={styles.arrow} />
          </p>
          <p className={styles.cardMeta}>
            <RouteMeta date={date} />
          </p>
        </div>
        <button type="button" className={styles.edit} onClick={focusDateStrip}>
          {t('edit')}
        </button>
      </div>
      <p className={styles.cardNotice}>{t('illustrativeData')}</p>
    </header>
  )
})
