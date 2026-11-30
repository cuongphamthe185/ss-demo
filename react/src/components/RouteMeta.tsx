// The search shown in the top bar and the iPhone route card:
// "HAN → LON" and "Sat 19 Dec · 1 adult · Economy".
import { ORIGIN, type IsoDate } from '../core'
import { useI18n } from '../i18n/i18n-context'

const DESTINATION = 'LON'

/** "HAN → LON", the arrow in its own span for styling. */
export function RouteCodes({ arrowClassName }: { arrowClassName?: string }) {
  return (
    <>
      {ORIGIN} <span className={arrowClassName}>→</span> {DESTINATION}
    </>
  )
}

/** "Sat 19 Dec · 1 adult · Economy". */
export function RouteMeta({ date }: { date: IsoDate }) {
  const { t, tn, fmt } = useI18n()
  return <>{`${fmt.date(date, 'short')} · ${tn('adults', 1)} · ${t('cabinEconomy')}`}</>
}
