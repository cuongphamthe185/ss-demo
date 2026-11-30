# ss-demo — HAN → London with Soaring Symbols

Two small flight-search demos that put the [Soaring Symbols](https://soaringsymbols.org) framework packages through their paces:

| | Framework | Package | Concept | Default |
|---|---|---|---|---|
| [`react/`](react) | React 19 + Vite | `@soaring-symbols/react@0.6.2-beta.0` | **Flydeck** — dense dashboard: filter sidebar, sortable table, expandable rows | dark |
| [`svelte/`](svelte) | Svelte 5 (runes) + Vite | `@soaring-symbols/svelte@0.6.2-beta.0` | **Farepass** — editorial landing: animated route arc, ticket cards, built-in transitions | light |

Live: React — <https://flydeck.pages.dev> · Svelte — <https://farepass.pages.dev> (Cloudflare Pages)

Both pages show the same 22 illustrative itineraries from Hà Nội (HAN) to London (LHR / LGW / STN) across 19 airlines, in Vietnamese and English, light and dark, from iPhone to desktop. Every airline and alliance mark comes from the package components; each app also has a **Component Lab** to try every prop (`type`, `variant`, `size`, `color`, `since`, `baseUrl`, `fallback`) against the live catalog.

> Illustrative data — not real schedules or fares. Flight numbers, times and prices are made up.

Notes from building these with the beta packages: [`INTEGRATION-NOTES.md`](INTEGRATION-NOTES.md).

## What each demo shows

- **Mark wrapper** (`react/src/components/Mark.tsx`, `svelte/src/components/Mark.svelte`): one place that picks the variant for the background — `color` on light, `dark` on dark when the airline has a dark file, otherwise the color file on a small light tile — and shows an IATA-code badge when the catalog has no file (Etihad and ANA have no icon) or the CDN fails.
- `type="icon"` in lists, `logo-stacked` for the nonstop hero, `tail` for China Southern and EVA Air, `since={1984}` for Korean Air's earlier mark, `variant="mono"` + `color` on the airline's brand colour, `AllianceLogo` in filters and rows, `baseUrl` switch between jsDelivr and unpkg.
- React-specific: `use()` + `<Suspense>`, `useTransition`, `useDeferredValue`, `useReducer`, Context, `useSyncExternalStore`, document metadata from components.
- Svelte-specific: runes and `.svelte.ts` state modules, snippets for `fallback`, `{#await}`, `animate:flip`, `fly` / `fade` / `slide` / `crossfade`, `Tween` and `Spring`, `MediaQuery` and `prefersReducedMotion`.

## Run locally

Node 22+ (tested on 24).

```bash
cd react   # or: cd svelte
npm ci
npm run dev       # dev server
npm test          # vitest: data, time zones, filters, formatting
npm run build     # static build in dist/
npm run preview   # serve the build
```

`svelte/` also has `npm run check` (svelte-check).

`src/core/` (data, itinerary maths, filters, formatting, VI/EN messages) is identical in both apps on purpose; keep it that way (`diff -r react/src/core svelte/src/core`).

Optional build-time variables (see each app's `.env.production`):

- `VITE_SIBLING_URL` — URL of the other demo, for the cross-link in the top bar.
- `VITE_MARKS_BASE_URL` — serve the marks from somewhere other than jsDelivr (passed to the components' `baseUrl`).

## Deploy (Cloudflare Pages, free)

Two Pages projects pointing at this repo, static only (no Functions):

| | React | Svelte |
|---|---|---|
| Root directory | `react` | `svelte` |
| Build command | `npm run build` | `npm run build` |
| Output directory | `dist` | `dist` |
| Environment variable | `NODE_VERSION=22` | `NODE_VERSION=22` |

## Credits and trademarks

Airline and alliance names, logos and marks are trademarks of their owners, shown only to identify them, through [Soaring Symbols](https://soaringsymbols.org) ([disclaimer](https://github.com/soaring-symbols/soaring-symbols/blob/main/DISCLAIMER.md)). This demo is not affiliated with or endorsed by any airline or alliance. The code here is a demo; the marks are not covered by any licence of this repository.
