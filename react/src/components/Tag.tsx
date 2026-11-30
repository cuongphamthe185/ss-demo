import type { ReactNode } from 'react'
import type { TagTone } from '../lib/tags'
import styles from './Tag.module.css'

export function Tag({ tone, children }: { tone: TagTone; children: ReactNode }) {
  return (
    <span className={styles.tag} data-tone={tone}>
      {children}
    </span>
  )
}
