// One itinerary as a compound component: <FlightRow> holds the state,
// <FlightRow.Summary> is the clickable line, <FlightRow.Detail> the panel it
// opens (aria-expanded / aria-controls).
import {
  createContext,
  memo,
  use,
  useCallback,
  useId,
  useMemo,
  type MemoExoticComponent,
  type ReactNode,
} from 'react'
import {
  airlineName,
  compactFlightNumber,
  formatDayOffset,
  planMark,
  stopsLabel,
  type Itinerary,
  type MessageKey,
  type MarkPlanReason,
} from '../core'
import { useI18n } from '../i18n/i18n-context'
import type { RowTag } from '../lib/tags'
import { useTheme } from '../theme/theme-context'
import { FlightDetail } from './FlightDetail'
import { AirlineMark, AllianceMark } from './Mark'
import { Tag } from './Tag'
import styles from './FlightRow.module.css'

interface RowState {
  readonly it: Itinerary
  readonly tags: readonly RowTag[]
  readonly expanded: boolean
  readonly detailId: string
  toggle(): void
}

const RowContext = createContext<RowState | null>(null)

function useRow(): RowState {
  const row = use(RowContext)
  if (!row) throw new Error('FlightRow.Summary and FlightRow.Detail go inside <FlightRow>')
  return row
}

/** The note under the price when the row's mark is not the plain file. */
const MARK_NOTES: Partial<Record<MarkPlanReason, MessageKey>> = {
  missing: 'noteFallback',
  noDark: 'noteLightTile',
}

interface FlightRowProps {
  itinerary: Itinerary
  tags: readonly RowTag[]
  expanded: boolean
  /** Called with the itinerary's id (one stable callback for every row). */
  onToggle(id: string): void
  children: ReactNode
}

type FlightRowComponent = MemoExoticComponent<(props: FlightRowProps) => ReactNode> & {
  Summary: typeof Summary
  Detail: typeof Detail
}

/** <FlightRow> with its parts: <FlightRow.Summary> and <FlightRow.Detail> (assigned below). */
export const FlightRow = memo(function FlightRow({
  itinerary,
  tags,
  expanded,
  onToggle,
  children,
}: FlightRowProps) {
  const detailId = useId()
  const id = itinerary.id
  const toggle = useCallback(() => onToggle(id), [onToggle, id])
  const row = useMemo<RowState>(
    () => ({ it: itinerary, tags, expanded, detailId, toggle }),
    [itinerary, tags, expanded, detailId, toggle],
  )
  return (
    <li className={styles.row} data-expanded={expanded || undefined}>
      <RowContext value={row}>{children}</RowContext>
    </li>
  )
}) as FlightRowComponent

function DayOffset({ days }: { days: number }) {
  const { tn } = useI18n()
  if (!days) return null
  return (
    <>
      <sup className={styles.offset} aria-hidden="true">
        {formatDayOffset(days)}
      </sup>
      <span className="visually-hidden">, {tn('arrivesDaysLater', days)}</span>
    </>
  )
}

function Alliances({ it, size }: { it: Itinerary; size: number }) {
  const { t } = useI18n()
  if (!it.alliances.length) {
    return (
      <span className={styles.noAlliance} role="img" aria-label={t('noAlliance')}>
        —
      </span>
    )
  }
  return (
    <span className={styles.alliances}>
      {it.alliances.map((a) => (
        <AllianceMark key={a} alliance={a} size={size} />
      ))}
    </span>
  )
}

function Summary() {
  const { it, tags, expanded, detailId, toggle } = useRow()
  const { t, fmt, locale } = useI18n()
  const { theme } = useTheme()
  const first = it.carriers[0]
  const name =
    it.carriers.length > 1
      ? t('multipleAirlines', { first: airlineName(first), n: it.carriers.length - 1 })
      : airlineName(first)
  const from = it.departureAirport
  const to = it.arrivalAirport
  const departTime = fmt.time(it.departUtc, from.timeZone)
  const arriveTime = fmt.time(it.arriveUtc, to.timeZone)
  const stops = stopsLabel(locale, it.stops)
  const stopsText = it.layovers.length
    ? `${stops} · ${it.layovers
        .map((l) => t('stopSummary', { airport: l.airport.code, duration: fmt.duration(l.minutes) }))
        .join(', ')}`
    : stops
  const plan = planMark({ kind: 'airline', query: first, type: 'icon', surface: theme })
  const noteKey = MARK_NOTES[plan.reason]
  const note = noteKey ? t(noteKey) : null
  const tagNodes = tags.slice(0, 2).map((tag) => (
    <Tag key={tag.key} tone={tag.tone}>
      {t(tag.key)}
    </Tag>
  ))

  return (
    <button
      type="button"
      className={styles.summary}
      aria-expanded={expanded}
      aria-controls={detailId}
      onClick={toggle}
    >
      <span className={styles.cAirline}>
        <AirlineMark airline={first} size="var(--row-mark)" alt="" />
        <span className={styles.airlineText}>
          <span className={styles.nameLine}>
            <span className={styles.name}>{name}</span>
            <span className={styles.inlineTag}>{tagNodes[0]}</span>
          </span>
          <span className={`${styles.numbers} mono`}>
            {it.segments.map((s) => compactFlightNumber(s.flightNumber)).join(' · ')}
          </span>
        </span>
        <span className={styles.inlineAlliance}>
          <Alliances it={it} size={16} />
        </span>
      </span>

      <span className={styles.cDepart}>
        <span className={`${styles.time} mono`}>{departTime}</span>
        <span className={`${styles.code} mono`}>{from.code}</span>
      </span>

      <span className={styles.cDuration}>
        <span className={styles.durationLine}>
          <span className={`${styles.duration} mono`}>{fmt.duration(it.totalMin)}</span>
          {tagNodes}
        </span>
        <span className={styles.track} aria-hidden="true">
          <span className={styles.dot} />
          {it.layovers.map((l) => (
            <span key={l.airport.code} className={`${styles.dot} ${styles.stopDot}`} />
          ))}
          <span className={styles.dot} />
        </span>
        <span className={it.stops === 0 ? styles.nonstop : styles.stops}>{stopsText}</span>
      </span>

      <span className={styles.cArrive}>
        <span className={`${styles.time} mono`}>
          {arriveTime}
          <DayOffset days={it.dayOffset} />
        </span>
        <span className={`${styles.code} mono`}>{to.code}</span>
      </span>

      <span className={styles.cAlliance}>
        <Alliances it={it} size={18} />
      </span>

      <span className={styles.cPrice}>
        <span className={`${styles.price} mono`}>{fmt.price(it.price)}</span>
        <span className={note ? styles.note : styles.perAdult}>{note ?? t('perAdult')}</span>
      </span>

      <span className={styles.chevron} aria-hidden="true">
        {expanded ? '▴' : '▾'}
      </span>

      {/* iPhone card: second line */}
      <span className={`${styles.mRoute} mono`}>
        {departTime} {from.code} <span className={styles.arrow}>→</span> {arriveTime}
        {formatDayOffset(it.dayOffset)} {to.code}
      </span>
      <span className={styles.mMeta} data-nonstop={it.stops === 0 || undefined}>
        {fmt.duration(it.totalMin)} · {[stops, ...it.layovers.map((l) => l.airport.code)].join(' ')}
      </span>
    </button>
  )
}

function Detail() {
  const { it, expanded, detailId } = useRow()
  if (!expanded) return null
  return (
    <div id={detailId} className={styles.detail}>
      <FlightDetail itinerary={it} />
    </div>
  )
}

FlightRow.Summary = Summary
FlightRow.Detail = Detail
