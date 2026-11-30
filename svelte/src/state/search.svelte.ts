// The search: date, filters, sort, and everything derived from them.
import {
  applyFilters,
  buildItineraries,
  countActiveFilters,
  defaultFilters,
  defaultSearchDate,
  filterOptions,
  sortItineraries,
  summarize,
  weekWindow,
  type Filters,
  type IsoDate,
  type SortKey,
} from '../core'

export const INITIAL_VISIBLE = 10

class SearchState {
  /** The 7-day strip stays centred on the default date; the user picks a day in it. */
  readonly dates: readonly IsoDate[] = weekWindow(defaultSearchDate())
  date = $state<IsoDate>(defaultSearchDate())
  filters = $state.raw<Filters>(defaultFilters())
  sort = $state<SortKey>('best')
  /** The first INITIAL_VISIBLE results, or all of them. */
  showAll = $state(false)

  all = $derived(buildItineraries(this.date))
  options = $derived(filterOptions(this.all))
  filtered = $derived(applyFilters(this.all, this.filters))
  sorted = $derived(sortItineraries(this.filtered, this.sort))
  shown = $derived(this.showAll ? this.sorted : this.sorted.slice(0, INITIAL_VISIBLE))
  /** Tags on the tickets: best / cheapest / fastest of the whole day. */
  summary = $derived(summarize(this.all))
  activeCount = $derived(countActiveFilters(this.filters))
  /** The airlines of the day (marketing carriers). */
  airlineCount = $derived(this.options.airlines.length)

  setFilters(patch: Partial<Filters>) {
    this.filters = { ...this.filters, ...patch }
  }

  resetFilters() {
    this.filters = defaultFilters()
  }

  setDate(date: IsoDate) {
    this.date = date
  }
}

export const search = new SearchState()
