// The UI language: a rune-backed module state, saved with the core helpers.
import {
  initialLocale,
  isLocale,
  saveLocale,
  t as coreT,
  tn as coreTn,
  type Locale,
  type MessageKey,
  type PluralKey,
  type Vars,
} from '../core'
import { extra, type ExtraKey } from '../lib/extra-messages'

function startLocale(): Locale {
  // The inline script in index.html already resolved it; reuse that answer
  const fromHtml = typeof document !== 'undefined' ? document.documentElement.lang : ''
  return isLocale(fromHtml) ? fromHtml : initialLocale()
}

class I18nState {
  locale = $state<Locale>(startLocale())

  set(next: Locale) {
    this.locale = next
    saveLocale(next)
    if (typeof document !== 'undefined') document.documentElement.lang = next
  }
}

export const i18n = new I18nState()

/** Message of the current locale (reactive when read in a template or $derived). */
export function t(key: MessageKey, vars?: Vars): string {
  return coreT(i18n.locale, key, vars)
}

export function tn(key: PluralKey, n: number, vars?: Vars): string {
  return coreTn(i18n.locale, key, n, vars)
}

/** App-only strings that core/messages.ts doesn't have. */
export function x(key: ExtraKey, vars?: Vars): string {
  return extra(i18n.locale, key, vars)
}
