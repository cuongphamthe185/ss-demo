import { useCallback, useSyncExternalStore } from 'react'

export const DESKTOP_QUERY = '(min-width: 1024px)'

// One MediaQueryList per query for the whole app, made on first use
const lists = new Map<string, MediaQueryList>()

function mediaList(query: string): MediaQueryList {
  let list = lists.get(query)
  if (!list) {
    list = window.matchMedia(query)
    lists.set(query, list)
  }
  return list
}

/** A CSS media query as React state; `serverValue` while rendering without a window. */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = mediaList(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => mediaList(query).matches,
    () => serverValue,
  )
}
