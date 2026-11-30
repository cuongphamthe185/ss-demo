import { memo } from 'react'
import { DISCLAIMER_URL, SIBLING_URL, SOARING_SYMBOLS_SITE } from '../app-config'
import { useI18n } from '../i18n/i18n-context'
import { VERSIONS } from '../lib/versions'
import styles from './Footer.module.css'

export const Footer = memo(function Footer() {
  const { t } = useI18n()
  const { components, catalog, react } = VERSIONS
  return (
    <footer className={styles.footer}>
      <p className={styles.disclaimer}>
        {t('footerDisclaimer')} {t('footerMarksBy')} (
        <a href={SOARING_SYMBOLS_SITE} target="_blank" rel="noopener">
          {t('footerSite')}
        </a>
        ,{' '}
        <a href={DISCLAIMER_URL} target="_blank" rel="noopener">
          {t('footerDisclaimerLink')}
        </a>
        ). <strong className={styles.notice}>{t('illustrativeData')}.</strong>
      </p>
      <p className={`${styles.versions} mono`}>
        {`${components.name} ${components.version} · ${catalog.name} ${catalog.version} · React ${react} + Vite`}
        {SIBLING_URL && (
          <>
            {' · '}
            <a href={SIBLING_URL} target="_blank" rel="noopener" className={styles.sibling}>
              {t('seeSvelteVersion')}
            </a>
          </>
        )}
      </p>
    </footer>
  )
})
