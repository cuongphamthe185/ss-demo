// UI strings of both apps, in Vietnamese and English (same keys, checked by
// the type below and by core.test.ts). `{name}` placeholders are filled by
// t()/tn(). Plural keys end in `_one` / `_other` (Intl.PluralRules
// categories); Vietnamese has only `other`, so its `_one` repeats it.
import type { Locale } from './types'

const en = {
  // Brand, top bar
  brandReact: 'Flight Deck',
  brandSvelte: 'Boarding Pass',
  builtWithReact: 'Built with React 19',
  builtWithSvelte: 'Built with Svelte 5',
  seeReactVersion: 'See the React version ↗',
  seeSvelteVersion: 'See the Svelte version ↗',
  siblingLinkLabel: 'Open the same demo built with {framework} (new tab)',
  language: 'Language',
  langVi: 'VI',
  langEn: 'EN',
  langNameVi: 'Tiếng Việt',
  langNameEn: 'English',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  switchToDark: 'Switch to dark theme',
  switchToLight: 'Switch to light theme',
  skipToResults: 'Skip to results',

  // Route and search
  adults_one: '{n} adult',
  adults_other: '{n} adults',
  cabinEconomy: 'Economy',
  edit: 'Edit',
  routeTitle: 'Hanoi to London',
  routeSubtitle: 'All London airports · one way · {date}',

  // Illustrative data notice
  illustrativeData: 'Illustrative data — not real schedules or fares',

  // Hero
  heroEyebrow: 'FLIGHTS · ILLUSTRATIVE DATA',
  heroTitleFrom: 'Hanoi',
  heroTitleTo: 'London',
  heroLead:
    'Compare {count} itineraries from Hanoi to Heathrow, Gatwick and Stansted. Every airline mark comes from Soaring Symbols.',
  onlyNonstop: 'THE ONLY NONSTOP',
  daily: 'daily',

  // Date strip
  dateStripLabel: 'Lowest fare for each day',
  lowTag: 'LOW',
  cheapestOfWeek: 'cheapest this week',
  vsCheapest: '{pct}% above the cheapest day',
  priceLegend: 'Bar height: price compared with the other days this week',
  noFlightsThatDay: 'No flights',
  fromPrice: 'from {price}',

  // Summary tabs
  summaryLabel: 'Sort shortcuts',
  summaryBest: 'Best',
  summaryCheapest: 'Cheapest',
  summaryFastest: 'Fastest',

  // Row tags
  tagBest: 'BEST',
  tagCheapest: 'CHEAPEST',
  tagFastest: 'FASTEST',
  tagShortLayover: 'SHORT LAYOVER',
  tagLongLayover: 'LONG LAYOVER',
  tagOvernight: 'OVERNIGHT',
  tagCodeshare: 'CODESHARE',

  // Filters
  filters: 'Filters',
  filtersWithCount: 'Filters · {n}',
  filterStops: 'Stops',
  nonstop: 'Nonstop',
  stops_one: '{n} stop',
  stops_other: '{n} stops',
  filterArriveAt: 'Arrive at',
  filterAirlines: 'Airlines',
  filterAlliance: 'Alliance',
  filterDeparture: 'Departure from {airport}',
  band0006: 'Night',
  band0612: 'Morning',
  band1218: 'Afternoon',
  band1824: 'Evening',
  filterMaxPrice: 'Max price',
  filterMaxDuration: 'Max travel time',
  upTo: 'Up to {value}',
  under: 'Under {value}',
  noLimit: 'No limit',
  allFilters: 'All',
  resetFilters: 'Reset filters',
  reset: 'Reset',
  clearAll: 'Clear all',
  showFlights_one: 'Show {n} flight',
  showFlights_other: 'Show {n} flights',
  close: 'Close',
  noAlliance: 'No alliance',
  lowestFrom: 'from {price}',

  // Sorting
  sort: 'Sort',
  sortBest: 'Best',
  sortPrice: 'Cheapest',
  sortDuration: 'Fastest',
  sortDeparture: 'Earliest departure',
  sortArrival: 'Earliest arrival',

  // Results
  flights_one: '{n} flight',
  flights_other: '{n} flights',
  updating: 'Updating results…',
  loading: 'Loading flights…',

  // Table headers
  colAirline: 'Airline',
  colDepart: 'Depart',
  colDuration: 'Duration · stops',
  colArrive: 'Arrive',
  colAlliance: 'Alliance',
  colPrice: 'Price',

  // Row labels
  perAdult: 'per adult',
  perAdultInclTaxes: 'per adult · taxes included',
  select: 'Select',
  selectFlight: 'Select flight',
  details: 'Details',
  toggleDetails: 'Details of {airline} {from} → {to}, {price}',
  arrivesDaysLater_one: 'arrives {n} day later',
  arrivesDaysLater_other: 'arrives {n} days later',
  operatedBy: 'Operated by {airline}',
  multipleAirlines: '{first} + {n} more',
  stopSummary: '{airport} {duration}',

  // Layovers
  layoverDuration: '{duration} layover',
  flagShort: 'Short connection',
  flagLong: 'Long layover',
  flagOvernight: 'Overnight',
  hubTag: 'HUB',
  hubOf: 'Hub of {airline}',
  changeAirlines: 'Change of airline',

  // Detail
  totalTravelTime: 'Total travel time',
  baggage: 'Baggage',
  baggagePieces: '{n} × {kg} kg checked',
  baggageWeight: '{kg} kg checked',
  cabinBag: '{kg} kg cabin',
  airlineInfo: 'About the airline',
  founded: 'Founded',
  alliance: 'Alliance',
  hubs: 'Hubs',
  localTimes: 'All times are local to each airport.',

  // Component Lab
  labTitle: 'Component Lab',
  labIntro: 'Try every prop of AirlineLogo and AllianceLogo against the live catalog.',
  labSpecimens: 'Specimens',
  labType: 'type',
  labVariant: 'variant',
  labSize: 'size',
  labColor: 'color',
  labSince: 'since',
  labBaseUrl: 'baseUrl',
  labAirline: 'Airline',
  labSearchPlaceholder: 'Search {n} airlines…',
  labNoResults: 'No airline matches “{query}”',
  labThenNow: 'Then & now',
  labCurrent: 'Current',
  labSinceYear: 'since {year}',
  labFallback: 'Fallback',
  labFallbackNote: 'Shown when the catalog has no file for that type or variant.',
  noteFallback: 'no icon yet → fallback',
  noteLightTile: 'no dark mark → light tile',
  noteNoMono: 'no mono → light tile',
  labMissingFile: 'No {type} file',
  labNone: 'none',
  labCopy: 'Copy',
  labCopied: 'Copied',
  labError: 'This combination throws: {message}',

  // Footer
  footerDisclaimer:
    'Airline and alliance names, logos and marks are trademarks of their owners, shown only to identify them. This demo is not affiliated with or endorsed by any airline or alliance.',
  footerMarksBy: 'Marks by Soaring Symbols',
  footerSite: 'soaringsymbols.org',
  footerDisclaimerLink: 'Disclaimer',

  // Empty state, show more
  emptyTitle: 'No flights match these filters',
  emptyBody: 'Remove a filter or raise the price or travel-time limit.',
  showMore_one: 'Show {n} more itinerary',
  showMore_other: 'Show {n} more itineraries',
  showLess: 'Show fewer',

  // Durations
  durationHm: '{h}h {m}m',
  durationH: '{h}h',
  durationM: '{m}m',
}

export type MessageKey = keyof typeof en
export type Messages = Readonly<Record<MessageKey, string>>

const vi: Messages = {
  brandReact: 'Flight Deck',
  brandSvelte: 'Boarding Pass',
  builtWithReact: 'Xây dựng bằng React 19',
  builtWithSvelte: 'Xây dựng bằng Svelte 5',
  seeReactVersion: 'Xem bản React ↗',
  seeSvelteVersion: 'Xem bản Svelte ↗',
  siblingLinkLabel: 'Mở bản demo dựng bằng {framework} (thẻ mới)',
  language: 'Ngôn ngữ',
  langVi: 'VI',
  langEn: 'EN',
  langNameVi: 'Tiếng Việt',
  langNameEn: 'English',
  theme: 'Giao diện',
  themeLight: 'Sáng',
  themeDark: 'Tối',
  switchToDark: 'Chuyển sang giao diện tối',
  switchToLight: 'Chuyển sang giao diện sáng',
  skipToResults: 'Chuyển tới kết quả',

  adults_one: '{n} người lớn',
  adults_other: '{n} người lớn',
  cabinEconomy: 'Phổ thông',
  edit: 'Sửa',
  routeTitle: 'Hà Nội đi London',
  routeSubtitle: 'Mọi sân bay London · một chiều · {date}',

  illustrativeData: 'Dữ liệu minh hoạ, không phải lịch bay/giá thật',

  heroEyebrow: 'VÉ MÁY BAY · DỮ LIỆU MINH HOẠ',
  heroTitleFrom: 'Hà Nội',
  heroTitleTo: 'London',
  heroLead:
    'So sánh {count} hành trình từ Hà Nội tới Heathrow, Gatwick và Stansted. Mọi logo hãng bay đều lấy từ Soaring Symbols.',
  onlyNonstop: 'BAY THẲNG DUY NHẤT',
  daily: 'hằng ngày',

  dateStripLabel: 'Giá thấp nhất từng ngày',
  lowTag: 'RẺ',
  cheapestOfWeek: 'rẻ nhất tuần',
  vsCheapest: 'đắt hơn ngày rẻ nhất {pct}%',
  priceLegend: 'Chiều cao cột: giá so với các ngày khác trong tuần',
  noFlightsThatDay: 'Không có chuyến',
  fromPrice: 'từ {price}',

  summaryLabel: 'Sắp xếp nhanh',
  summaryBest: 'Tốt nhất',
  summaryCheapest: 'Rẻ nhất',
  summaryFastest: 'Nhanh nhất',

  tagBest: 'TỐT NHẤT',
  tagCheapest: 'RẺ NHẤT',
  tagFastest: 'NHANH NHẤT',
  tagShortLayover: 'NỐI CHUYẾN NGẮN',
  tagLongLayover: 'CHỜ LÂU',
  tagOvernight: 'QUA ĐÊM',
  tagCodeshare: 'LIÊN DANH',

  filters: 'Bộ lọc',
  filtersWithCount: 'Bộ lọc · {n}',
  filterStops: 'Điểm dừng',
  nonstop: 'Bay thẳng',
  stops_one: '{n} điểm dừng',
  stops_other: '{n} điểm dừng',
  filterArriveAt: 'Sân bay đến',
  filterAirlines: 'Hãng bay',
  filterAlliance: 'Liên minh',
  filterDeparture: 'Giờ cất cánh từ {airport}',
  band0006: 'Đêm',
  band0612: 'Sáng',
  band1218: 'Chiều',
  band1824: 'Tối',
  filterMaxPrice: 'Giá tối đa',
  filterMaxDuration: 'Tổng thời gian tối đa',
  upTo: 'Tối đa {value}',
  under: 'Dưới {value}',
  noLimit: 'Không giới hạn',
  allFilters: 'Tất cả',
  resetFilters: 'Đặt lại bộ lọc',
  reset: 'Đặt lại',
  clearAll: 'Xoá hết',
  showFlights_one: 'Xem {n} chuyến',
  showFlights_other: 'Xem {n} chuyến',
  close: 'Đóng',
  noAlliance: 'Không liên minh',
  lowestFrom: 'từ {price}',

  sort: 'Sắp xếp',
  sortBest: 'Tốt nhất',
  sortPrice: 'Rẻ nhất',
  sortDuration: 'Nhanh nhất',
  sortDeparture: 'Đi sớm nhất',
  sortArrival: 'Đến sớm nhất',

  flights_one: '{n} chuyến',
  flights_other: '{n} chuyến',
  updating: 'Đang cập nhật kết quả…',
  loading: 'Đang tải chuyến bay…',

  colAirline: 'Hãng bay',
  colDepart: 'Giờ đi',
  colDuration: 'Thời gian · điểm dừng',
  colArrive: 'Giờ đến',
  colAlliance: 'Liên minh',
  colPrice: 'Giá',

  perAdult: 'mỗi người lớn',
  perAdultInclTaxes: 'mỗi người lớn · đã gồm thuế',
  select: 'Chọn',
  selectFlight: 'Chọn chuyến',
  details: 'Chi tiết',
  toggleDetails: 'Chi tiết {airline} {from} → {to}, {price}',
  arrivesDaysLater_one: 'đến sau {n} ngày',
  arrivesDaysLater_other: 'đến sau {n} ngày',
  operatedBy: 'Khai thác bởi {airline}',
  multipleAirlines: '{first} + {n} hãng khác',
  stopSummary: '{airport} {duration}',

  layoverDuration: 'Chờ nối chuyến {duration}',
  flagShort: 'Nối chuyến ngắn',
  flagLong: 'Chờ lâu',
  flagOvernight: 'Qua đêm',
  hubTag: 'HUB',
  hubOf: 'Sân bay trung chuyển của {airline}',
  changeAirlines: 'Đổi hãng bay',

  totalTravelTime: 'Tổng thời gian',
  baggage: 'Hành lý',
  baggagePieces: '{n} kiện × {kg} kg ký gửi',
  baggageWeight: '{kg} kg ký gửi',
  cabinBag: '{kg} kg xách tay',
  airlineInfo: 'Về hãng bay',
  founded: 'Thành lập',
  alliance: 'Liên minh',
  hubs: 'Sân bay trung chuyển',
  localTimes: 'Mọi giờ đều là giờ địa phương của từng sân bay.',

  labTitle: 'Phòng thử component',
  labIntro: 'Thử mọi prop của AirlineLogo và AllianceLogo với catalog thật.',
  labSpecimens: 'Mẫu',
  labType: 'type',
  labVariant: 'variant',
  labSize: 'size',
  labColor: 'color',
  labSince: 'since',
  labBaseUrl: 'baseUrl',
  labAirline: 'Hãng bay',
  labSearchPlaceholder: 'Tìm trong {n} hãng…',
  labNoResults: 'Không có hãng nào khớp “{query}”',
  labThenNow: 'Xưa & nay',
  labCurrent: 'Hiện tại',
  labSinceYear: 'từ {year}',
  labFallback: 'Fallback',
  labFallbackNote: 'Hiện khi catalog không có file cho type hoặc variant đó.',
  noteFallback: 'chưa có icon → fallback',
  noteLightTile: 'không có bản tối → nền sáng',
  noteNoMono: 'không có bản mono → nền sáng',
  labMissingFile: 'Không có file {type}',
  labNone: 'không',
  labCopy: 'Sao chép',
  labCopied: 'Đã chép',
  labError: 'Tổ hợp này gây lỗi: {message}',

  footerDisclaimer:
    'Tên, logo và biểu tượng của các hãng bay và liên minh là thương hiệu của chủ sở hữu, chỉ dùng để nhận diện. Bản demo này không liên kết với, cũng không được bảo trợ bởi hãng bay hay liên minh nào.',
  footerMarksBy: 'Logo từ Soaring Symbols',
  footerSite: 'soaringsymbols.org',
  footerDisclaimerLink: 'Tuyên bố miễn trừ',

  emptyTitle: 'Không có chuyến bay phù hợp bộ lọc',
  emptyBody: 'Bỏ bớt bộ lọc hoặc nới giới hạn giá, thời gian bay.',
  showMore_one: 'Xem thêm {n} chuyến',
  showMore_other: 'Xem thêm {n} chuyến',
  showLess: 'Thu gọn',

  durationHm: '{h} giờ {m} phút',
  durationH: '{h} giờ',
  durationM: '{m} phút',
}

export const messages = { vi, en } satisfies Record<Locale, Messages>

export type Vars = Readonly<Record<string, string | number>>

/** Replaces `{name}` with `vars.name`; unknown placeholders stay as they are. */
export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  )
}

export function t(locale: Locale, key: MessageKey, vars?: Vars): string {
  return interpolate(messages[locale][key], vars)
}

/** Base names of the plural keys (`flights` for `flights_one` / `flights_other`). */
export type PluralKey = MessageKey extends infer K
  ? K extends `${infer Base}_other`
    ? Base
    : never
  : never

const intlTag = (locale: Locale) => (locale === 'vi' ? 'vi-VN' : 'en-GB')

const pluralRules = new Map<Locale, Intl.PluralRules>()
const numberFormats = new Map<Locale, Intl.NumberFormat>()

function numberFormat(locale: Locale): Intl.NumberFormat {
  let f = numberFormats.get(locale)
  if (!f) {
    f = new Intl.NumberFormat(intlTag(locale))
    numberFormats.set(locale, f)
  }
  return f
}

/**
 * A plural message: picks `<key>_<category>` by Intl.PluralRules (falling
 * back to `_other`) and fills `{n}` with the number formatted for the
 * locale, plus any other `vars`.
 */
export function tn(locale: Locale, key: PluralKey, n: number, vars?: Vars): string {
  let rules = pluralRules.get(locale)
  if (!rules) {
    rules = new Intl.PluralRules(intlTag(locale))
    pluralRules.set(locale, rules)
  }
  const dict = messages[locale] as Readonly<Record<string, string>>
  const template = dict[`${key}_${rules.select(n)}`] ?? dict[`${key}_other`]
  const nText = numberFormat(locale).format(n)
  return interpolate(template, { ...vars, n: nText })
}

/** `t` and `tn` bound to a locale. */
export function translator(locale: Locale) {
  return {
    locale,
    t: (key: MessageKey, vars?: Vars) => t(locale, key, vars),
    tn: (key: PluralKey, n: number, vars?: Vars) => tn(locale, key, n, vars),
  }
}
