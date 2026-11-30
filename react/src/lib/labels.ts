// The few React-only strings that core/messages.ts (shared with Svelte) lacks.
import { interpolate, type Locale, type Vars } from '../core'

const LABELS = {
  en: {
    labPreview: 'Live preview',
    labSearchLabel: 'Search the catalog',
    sortLabel: 'Sort results',
  },
  vi: {
    labPreview: 'Xem trực tiếp',
    labSearchLabel: 'Tìm trong catalog',
    sortLabel: 'Sắp xếp kết quả',
  },
} satisfies Record<Locale, Record<string, string>>

export type LabelKey = keyof (typeof LABELS)['en']

/** An app-only label, with `{name}` placeholders filled from `vars`. */
export function label(locale: Locale, key: LabelKey, vars?: Vars): string {
  return interpolate(LABELS[locale][key], vars)
}
