import { useEffect, useId, useRef } from 'react'
import { useI18n } from '../i18n/i18n-context'
import { FilterPanel, type FilterPanelProps } from './FilterPanel'
import styles from './FilterSheet.module.css'

/** The filters in a native modal <dialog> shown as a bottom sheet (< 1024px). */
export function FilterSheet({
  open,
  onClose,
  resultCount,
  ...panel
}: Omit<FilterPanelProps, 'variant' | 'titleExtra' | 'titleId'> & {
  open: boolean
  onClose(): void
  resultCount: number
}) {
  const { t, tn } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={styles.inner}>
        <span className={styles.handle} aria-hidden="true" />
        <FilterPanel
          variant="sheet"
          titleId={titleId}
          titleExtra={
            <button type="button" className={styles.close} onClick={onClose} aria-label={t('close')}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          }
          {...panel}
        />
        <div className={styles.footer}>
          <button type="button" className={styles.show} onClick={onClose}>
            {tn('showFlights', resultCount)}
          </button>
        </div>
      </div>
    </dialog>
  )
}
