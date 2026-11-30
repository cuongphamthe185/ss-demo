// Filter state for useReducer. Stops, arrival airports and airlines are shown
// as checklists that start all ticked (empty = every option); alliances and
// departure bands are opt-in chips (empty = any).
import type { AllianceName } from 'soaring-symbols'
import { defaultFilters, toggle, type DepartBand, type Filters } from '../core'

export type FilterAction =
  | { type: 'stops'; value: number; all: readonly number[] }
  | { type: 'arrival'; value: string; all: readonly string[] }
  | { type: 'airline'; value: string; all: readonly string[] }
  | { type: 'alliance'; value: AllianceName }
  | { type: 'band'; value: DepartBand }
  | { type: 'maxPrice'; value: number | null }
  | { type: 'maxDuration'; value: number | null }
  | { type: 'reset' }

/** Whether a checklist value is ticked (an empty selection ticks all). */
export function isIncluded<T>(selected: readonly T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value)
}

/**
 * Unticks or ticks a checklist value. Ticking everything goes back to the
 * empty selection; unticking the last ticked value does nothing (an empty
 * list would mean "all").
 */
export function toggleIncluded<T>(selected: readonly T[], value: T, all: readonly T[]): readonly T[] {
  const base = selected.length ? selected : all
  const next = toggle(base, value)
  if (next.length === 0) return selected
  return all.every((v) => next.includes(v)) ? [] : next
}

export function filtersReducer(state: Filters, action: FilterAction): Filters {
  switch (action.type) {
    case 'stops':
      return { ...state, stops: toggleIncluded(state.stops, action.value, action.all) }
    case 'arrival':
      return {
        ...state,
        arrivalAirports: toggleIncluded(state.arrivalAirports, action.value, action.all),
      }
    case 'airline':
      return { ...state, airlines: toggleIncluded(state.airlines, action.value, action.all) }
    case 'alliance':
      return { ...state, alliances: toggle(state.alliances, action.value) }
    case 'band':
      return { ...state, departBands: toggle(state.departBands, action.value) }
    case 'maxPrice':
      return { ...state, maxPriceUsd: action.value }
    case 'maxDuration':
      return { ...state, maxDurationMin: action.value }
    case 'reset':
      return defaultFilters()
  }
}
