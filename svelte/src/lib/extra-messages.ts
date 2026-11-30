// Strings only this app's UI needs (core/messages.ts is shared with the React
// app and stays byte-identical, so app-specific text lives here).
import { interpolate, type Locale, type Vars } from '../core'

const en = {
  from: 'from',
  leg: 'Leg {n}',
  selected: 'Selected',
  fallbackNote: 'no {type} file → fallback snippet',
  tailCaption: 'type="{type}"',
  routeArcLabel: 'Route arc from Hanoi to London',
  sortOptions: 'Sort order',
  quickFilters: 'Quick filters',
  labPlayground: 'Playground',
  labSurface: 'Background',
  labLight: 'light',
  labDark: 'dark',
  labCssSize: 'CSS string',
  labPassColor: 'pass color',
  labDefaultCdn: 'jsDelivr (default)',
  labResults: 'Matching airlines',
  labIntroLong:
    'Change type, variant, size, color, since and baseUrl and the component answers right away: bind:group, $derived, {#snippet fallback()}.',
  labThen: '{year}',
  labNow: 'now',
  footerBuilt: 'Built with Svelte {version} + Vite',
  airlineCountLead: '{count} itineraries from {airlines} airlines, via Doha, Dubai, Istanbul, Singapore, Hong Kong… and one nonstop.',
}

export type ExtraKey = keyof typeof en

const vi: Readonly<Record<ExtraKey, string>> = {
  from: 'từ',
  leg: 'Chặng {n}',
  selected: 'Đã chọn',
  fallbackNote: 'chưa có file {type} → snippet fallback',
  tailCaption: 'type="{type}"',
  routeArcLabel: 'Đường bay từ Hà Nội tới London',
  sortOptions: 'Thứ tự sắp xếp',
  quickFilters: 'Lọc nhanh',
  labPlayground: 'Sân thử',
  labSurface: 'Nền',
  labLight: 'sáng',
  labDark: 'tối',
  labCssSize: 'chuỗi CSS',
  labPassColor: 'truyền color',
  labDefaultCdn: 'jsDelivr (mặc định)',
  labResults: 'Hãng khớp',
  labIntroLong:
    'Đổi type, variant, size, color, since, baseUrl và xem component phản hồi ngay: bind:group, $derived, {#snippet fallback()}.',
  labThen: '{year}',
  labNow: 'nay',
  footerBuilt: 'Xây dựng bằng Svelte {version} + Vite',
  airlineCountLead: '{count} hành trình từ {airlines} hãng, nối chuyến qua Doha, Dubai, Istanbul, Singapore, Hồng Kông… và một chuyến bay thẳng.',
}

const MESSAGES: Record<Locale, Readonly<Record<ExtraKey, string>>> = { vi, en }

export function extra(locale: Locale, key: ExtraKey, vars?: Vars): string {
  return interpolate(MESSAGES[locale][key], vars)
}
