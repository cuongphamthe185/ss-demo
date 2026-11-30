// Build-time settings (Vite env) and the package versions shown in the UI.
import { version as svelteMarksVersion } from '@soaring-symbols/svelte/package.json'
import { version as catalogVersion } from 'soaring-symbols/package.json'
import { version as svelteVersion } from 'svelte/package.json'

/** URL of the React twin of this demo; the link is hidden while it is empty. */
export const SIBLING_URL: string = (import.meta.env.VITE_SIBLING_URL ?? '').trim()

/**
 * Where the mark files are, instead of jsDelivr (the folder holding
 * `airlines/` and `alliances/`). Empty = the package's default CDN.
 */
export const MARKS_BASE_URL: string | undefined =
  (import.meta.env.VITE_MARKS_BASE_URL ?? '').trim() || undefined

export const UNPKG_BASE_URL = `https://unpkg.com/soaring-symbols@${catalogVersion}/dist`

export const VERSIONS = {
  marks: svelteMarksVersion,
  catalog: catalogVersion,
  svelte: svelteVersion,
} as const

export const SOARING_SYMBOLS_SITE = 'https://soaringsymbols.org'
export const SOARING_SYMBOLS_DISCLAIMER =
  'https://github.com/soaring-symbols/soaring-symbols/blob/main/DISCLAIMER.md'
