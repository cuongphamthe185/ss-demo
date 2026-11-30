import { Fragment } from 'react'
import {
  airlineName,
  airlineOf,
  brandColor,
  dayNumber,
  formatDayOffset,
  hasAsset,
  planMark,
  readableTextOn,
  zonedParts,
  type Airport,
  type Baggage,
  type Itinerary,
  type MessageKey,
  type Surface,
  type UtcMs,
} from '../core'
import { useI18n } from '../i18n/i18n-context'
import { AirlineMark, AllianceMark } from './Mark'
import { Tag } from './Tag'
import styles from './FlightDetail.module.css'

export function FlightDetail({ itinerary }: { itinerary: Itinerary }) {
  const { t } = useI18n()
  return (
    <div className={styles.detail}>
      <div className={styles.timelineCol}>
        <SegmentTimeline itinerary={itinerary} />
        <p className={styles.localTimes}>{t('localTimes')}</p>
      </div>
      <div className={styles.cards}>
        {itinerary.carriers.map((code) => (
          <AirlineCard key={code} code={code} baggage={itinerary.baggage} />
        ))}
      </div>
    </div>
  )
}

function StopLine({
  utc,
  airport,
  startDate,
}: {
  utc: UtcMs
  airport: Airport
  startDate: string
}) {
  const { fmt, locale, tn } = useI18n()
  const days = dayNumber(zonedParts(utc, airport.timeZone).date) - dayNumber(startDate)
  return (
    <p className={`${styles.stop} mono`}>
      <time className={styles.stopTime}>{fmt.time(utc, airport.timeZone)}</time>
      <span>
        {airport.city[locale]} · {airport.name[locale]} ({airport.code})
        {days > 0 && (
          <>
            <span className={styles.plus} aria-hidden="true">
              {' '}
              {formatDayOffset(days)}
            </span>
            <span className="visually-hidden">, {tn('arrivesDaysLater', days)}</span>
          </>
        )}
      </span>
    </p>
  )
}

function SegmentTimeline({ itinerary: it }: { itinerary: Itinerary }) {
  const { t, fmt, locale } = useI18n()
  return (
    <ol className={styles.timeline}>
      {it.segments.map((s, i) => {
        const layover = it.layovers[i]
        const next = it.segments[i + 1]
        return (
          <Fragment key={`${s.flightNumber}-${i}`}>
            <li className={styles.segment}>
              <StopLine utc={s.departUtc} airport={s.from} startDate={it.date} />
              <p className={styles.segMeta}>
                <AirlineMark airline={s.carrier} size={16} alt="" />
                <span>
                  <span className="mono">{s.flightNumber}</span> · {s.aircraft} ·{' '}
                  {fmt.duration(s.blockMin)}
                </span>
              </p>
              {s.codeshare && (
                <p className={styles.operated}>
                  <AirlineMark airline={s.operatingCarrier} size={16} alt="" />
                  {t('operatedBy', { airline: airlineName(s.operatingCarrier) })}
                </p>
              )}
              <StopLine utc={s.arriveUtc} airport={s.to} startDate={it.date} />
            </li>
            {layover && (
              <li className={styles.layover}>
                <span>
                  {t('layoverDuration', { duration: fmt.duration(layover.minutes) })} ·{' '}
                  {layover.airport.city[locale]} ({layover.airport.code})
                  {layover.hubOf && <> · {t('hubOf', { airline: airlineName(layover.hubOf) })}</>}
                </span>
                <span className={styles.flags}>
                  {layover.short && <Tag tone="warn">{t('flagShort')}</Tag>}
                  {layover.long && <Tag tone="muted">{t('flagLong')}</Tag>}
                  {layover.overnight && <Tag tone="muted">{t('flagOvernight')}</Tag>}
                  {layover.isHub && <Tag tone="accent">{t('hubTag')}</Tag>}
                  {next && next.carrier !== s.carrier && (
                    <Tag tone="muted">{t('changeAirlines')}</Tag>
                  )}
                </span>
              </li>
            )}
          </Fragment>
        )
      })}
    </ol>
  )
}

/**
 * Which file the brand panel shows, as a caption for the demo: the mono file
 * in the ink color, else what the surface's own plan falls back to.
 */
function panelCaption(
  code: string,
  ink: string,
  surface: Surface,
  t: (key: MessageKey) => string,
): string {
  if (hasAsset(code, 'icon', 'mono')) return `mono · color="${ink === '#ffffff' ? '#fff' : '#000'}"`
  const plan = planMark({ kind: 'airline', query: code, type: 'icon', surface })
  switch (plan.reason) {
    case 'missing':
      return t('noteFallback')
    case 'noDark':
    case 'noMono':
      // No mono and no dark file: the color file on a light tile
      return t('noteNoMono')
    case 'file':
      return `no mono → ${plan.variant}`
  }
}

function AirlineCard({ code, baggage }: { code: string; baggage: Baggage }) {
  const { t, fmt } = useI18n()
  const airline = airlineOf(code)
  const brand = brandColor(airline)
  const ink = readableTextOn(brand)
  // The brand panel counts as a dark surface when white reads better on it
  const surface: Surface = ink === '#ffffff' ? 'dark' : 'light'
  const hasTail = hasAsset(airline, 'tail')
  const bag =
    baggage.pieces === null
      ? t('baggageWeight', { kg: baggage.kg })
      : t('baggagePieces', { n: baggage.pieces, kg: baggage.kg })

  return (
    <section className={styles.card} aria-label={`${t('airlineInfo')}: ${airline.name}`}>
      <div className={styles.panel} style={{ background: brand, color: ink }}>
        {/* mono + color on the brand color; without a mono file: dark file, light tile, badge */}
        <AirlineMark
          airline={code}
          variant="mono"
          color={ink}
          size={32}
          alt=""
          fallback={<AirlineMark airline={code} surface={surface} size={32} alt="" />}
        />
        <code className={styles.caption}>{panelCaption(code, ink, surface, t)}</code>
        {hasTail && (
          <span className={styles.tail}>
            <AirlineMark
              airline={code}
              type="tail"
              surface={surface}
              size={44}
              alt=""
              fallback={<AirlineMark airline={code} surface={surface} size={32} alt="" />}
            />
          </span>
        )}
      </div>
      <div className={styles.cardBody}>
        <h4 className={styles.cardTitle}>
          {airline.name} · <span className="mono">{airline.iata} / {airline.icao}</span>
        </h4>
        <p className={styles.facts}>
          {fmt.country(airline.country)}
          {airline.founded && (
            <>
              {' '}
              · {t('founded')} {airline.founded}
            </>
          )}
          {airline.alliance ? (
            <>
              {' '}
              · <AllianceMark alliance={airline.alliance} size={16} alt="" /> {airline.alliance}
            </>
          ) : (
            <> · {t('noAlliance')}</>
          )}
        </p>
        <p className={styles.facts}>
          {t('baggage')}: {bag} · {t('cabinBag', { kg: baggage.cabinKg })}
        </p>
        {airline.hubs?.length ? (
          <p className={styles.facts}>
            {t('hubs')}: <span className="mono">{airline.hubs.join(' · ')}</span>
          </p>
        ) : null}
      </div>
    </section>
  )
}
