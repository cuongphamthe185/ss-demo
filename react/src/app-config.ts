// Build-time settings (Vite env). Empty strings mean "not set".
import { VERSIONS } from './lib/versions'

/** Folder holding `airlines/` and `alliances/`; undefined = the package's jsDelivr default. */
export const MARKS_BASE_URL: string | undefined = import.meta.env.VITE_MARKS_BASE_URL || undefined

/** URL of the Svelte version of the demo; the link is hidden when empty. */
export const SIBLING_URL: string = import.meta.env.VITE_SIBLING_URL ?? ''

/** unpkg mirror of the installed catalog release, offered in the Component Lab. */
export const UNPKG_BASE_URL = `https://unpkg.com/${VERSIONS.catalog.name}@${VERSIONS.catalog.version}/dist`

export const SOARING_SYMBOLS_SITE = 'https://soaringsymbols.org'
export const DISCLAIMER_URL =
  'https://github.com/soaring-symbols/soaring-symbols/blob/main/DISCLAIMER.md'

/** Rows of the flight table shown before "Show N more". */
export const INITIAL_ROWS = 10

export const THEME_COLORS = { dark: '#0b1220', light: '#f6f8fb' } as const
