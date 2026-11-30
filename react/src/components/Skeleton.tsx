import { useI18n } from '../i18n/i18n-context'
import styles from './Skeleton.module.css'

function Block({ height, width = '100%' }: { height: number; width?: string }) {
  return <span className={styles.block} style={{ height, width }} />
}

export function ResultsSkeleton() {
  const { t } = useI18n()
  return (
    <div className={styles.stack} aria-busy="true" role="status">
      <span className="visually-hidden">{t('loading')}</span>
      <div className={styles.tabs}>
        <Block height={88} />
        <Block height={88} />
        <Block height={88} />
      </div>
      <Block height={20} width="30%" />
      <div className={styles.rows}>
        {Array.from({ length: 6 }, (_, i) => (
          <Block key={i} height={66} />
        ))}
      </div>
    </div>
  )
}

export function FiltersSkeleton() {
  return (
    <div className={styles.stack} aria-hidden="true">
      <Block height={18} width="40%" />
      {Array.from({ length: 8 }, (_, i) => (
        <Block key={i} height={22} />
      ))}
    </div>
  )
}
