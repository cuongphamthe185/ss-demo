// Server-render sanity check: the whole app renders without a DOM, the
// suspended parts show their skeletons, and the Lab's marks resolve.
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App (server render)', () => {
  it('renders the shell in English with the metadata, skeletons and Lab specimens', () => {
    const html = renderToString(<App locale="en" />)
    expect(html).toContain('Flight Deck')
    expect(html).toContain('<title>')
    expect(html).toContain('name="description"')
    expect(html).toContain('Built with React 19')
    expect(html).toContain('aria-busy="true"')
    // Lab: jsDelivr pinned to the catalog release, the fallback badge for ZZ, the light tile for oneworld
    expect(html).toContain('https://cdn.jsdelivr.net/npm/soaring-symbols@0.6.2/dist/airlines/vietnam-airlines/logo-stacked-dark.svg')
    expect(html).toMatch(/data-mark="fallback"[^>]*>ZZ</)
    expect(html).toContain('alliances/oneworld/icon.svg')
    expect(html).toContain('@soaring-symbols/react 0.6.2-beta.0')
    // Every mark <img> keeps an alt (the package default or ours)
    expect(html.match(/<img(?![^>]*\salt=)[^>]*>/g) ?? []).toEqual([])
  })

  it('renders in Vietnamese', () => {
    const html = renderToString(<App locale="vi" />)
    expect(html).toContain('Xây dựng bằng React 19')
    expect(html).toContain('Phòng thử component')
  })
})
