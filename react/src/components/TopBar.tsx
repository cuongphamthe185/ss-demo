import { memo } from 'react'
import { SIBLING_URL } from '../app-config'
import type { IsoDate, Locale } from '../core'
import { useI18n } from '../i18n/i18n-context'
import { useTheme } from '../theme/theme-context'
import { AtomGlyph } from './AtomGlyph'
import { RouteCodes, RouteMeta } from './RouteMeta'
import styles from './TopBar.module.css'

const LOCALES: readonly Locale[] = ['en', 'vi']

export const TopBar = memo(function TopBar({ date }: { date: IsoDate }) {
  const { t, locale, setLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className={styles.bar}>
      <div className={styles.brand}>
        <span className={styles.glyph}>
          <AtomGlyph size={30} />
        </span>
        <span className={styles.name}>{t('brandReact')}</span>
      </div>

      <p className={styles.route}>
        <span className={styles.routeCodes}>
          <RouteCodes arrowClassName={styles.arrow} />
        </span>
        <span>
          · <RouteMeta date={date} />
        </span>
      </p>

      <span className={styles.spacer} />

      <span className={styles.badge}>{t('builtWithReact')}</span>

      <div className={styles.segmented} role="group" aria-label={t('language')}>
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            className={styles.segment}
            aria-pressed={locale === l}
            aria-label={l === 'vi' ? t('langNameVi') : t('langNameEn')}
            onClick={() => setLocale(l)}
          >
            {l === 'vi' ? t('langVi') : t('langEn')}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={styles.themeButton}
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
        title={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 1.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" />
        </svg>
        <span className={styles.themeText}>{theme === 'dark' ? t('themeDark') : t('themeLight')}</span>
      </button>

      {SIBLING_URL && (
        <a
          className={styles.sibling}
          href={SIBLING_URL}
          target="_blank"
          rel="noopener"
          aria-label={t('siblingLinkLabel', { framework: 'Svelte' })}
        >
          {t('seeSvelteVersion')}
        </a>
      )}
    </header>
  )
})
