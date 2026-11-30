# Integration notes — `@soaring-symbols/react` & `@soaring-symbols/svelte` 0.6.2-beta.0

Notes from building the two demos in this repo (React 19.3.1, Svelte 5.59.2, Vite 8.4, TypeScript). Ordered roughly by how much they cost us. Each item says what happened, how the demo works around it, and a suggestion.

**What worked well:** installs cleanly (no peer warnings with React 19.3 / Svelte 5.59 / Vite 8), no build step or SSR issues, svelte-check and `tsc` pass with the shipped types, `getAirline` resolves every code we threw at it (IATA, ICAO, slug, name), URLs are pinned to the release so marks always match the catalog, and `mono` + `color` via CSS mask is a neat trick that recolours any mono mark with one prop.

## Bugs

### 1. React: `alt={undefined}` removes the default `alt`
`index.js` builds the `<img>` props as `{ src, alt: mark.name, …, ...rest }`, so a wrapper that forwards props (`<AirlineLogo alt={props.alt} …/>`) with no `alt` spreads `alt: undefined` over the default and the `<img>` renders **without** `alt`. Caught by an SSR test.
- Workaround: forward `alt` only when defined.
- Suggestion: `alt: rest.alt ?? mark.name` (the masked `<span>` path already does this via `maskMark`).

## Missing signals

### 2. `variant="dark"` falls back to the colour file silently
When a mark has no dark file (China Eastern, China Airlines, ANA logo, oneworld, Korean Air 1984 …) the component quietly renders the colour file. On a dark page that often means a dark mark on a dark background. Both demos re-implement the package's own rule (`assets[type].dark`, with `since` handling) just to decide whether to put the mark on a light tile.
- Suggestion: expose what was resolved — e.g. a `data-variant="color"` attribute on the element, an `onResolve(info)` callback, or an exported, typed `resolveMark()` (it exists in `mark.js` but isn't part of the public API).

### 3. `fallback` doesn't cover load errors
`fallback` only renders when the catalog has no file. A CDN failure (or a blocked jsDelivr) leaves a broken image. Each app keeps its own "failed" state keyed on the inputs (so it can retry when they change). For `mono` + `color` the mark is a CSS mask on a `<span>`, so a failed load can't be detected at all.
- Suggestion: render `fallback` on `error` too (the component already owns the element), and document that masked marks can't.

### 4. No way to know whether the fallback was used
Labs, "no file" notes and test assertions all had to recompute existence with `hasAsset`-style helpers.

## API ergonomics

### 5. No app-wide defaults
`baseUrl` and `fallback` have to be passed on every call, so a wrapper component is mandatory in any real app. Suggestion: a context/provider (React) or `setContext` helper (Svelte) for `baseUrl`, a default `fallback`, and maybe a default `variant`.

### 6. `fallback` doesn't know the size or airline
A badge that matches the mark's size duplicates the size logic. Suggestion: allow a render function — React `fallback={(airline, size) => …}`, Svelte a snippet with parameters `{#snippet fallback(airline, size)}`.

### 7. An invalid `type` / `variant` throws during render
Fine for typed code, but a Lab-style UI (or a CMS value) takes the whole tree down; React needed an error boundary, Svelte a `<svelte:boundary>`. Suggestion: `console.warn` in dev and render `fallback`.

### 8. Alliances
- Alliances only have `icon`, yet the props type accepts `type="logo"`, which always ends in the fallback. A wrapper serving both kinds needs casts (`type as AllianceAssetType`).
- `AllianceLogo` / `hasAllianceAsset` take no `since`, although `Alliance.history` exists.
- There is no short code for an alliance fallback; apps derive their own initials.

### 9. Sizing helpers
A string `size` goes to inline `style`, so a light tile that adds padding has to compute `calc(size - 6px)` itself. Logos are square (64×64 viewBox), so horizontal wordmarks look small at any given `size`; the README could say "use `icon` in lists, `logo` only in boxes ≥ ~88px".

### 10. `alt` default next to visible names
Every mark sitting next to the written airline name needs `alt=""` to avoid screen readers announcing the name twice. Worth a line in the README (or a `decorative` prop).

### 11. Svelte: styling the inner element
Scoped `<style>` in the parent can't reach the `<img>`/`<span>`, so even `display: block` needs `:global(img)` or the `style` prop. There is no `class` passthrough documented and no way to tell which element was rendered. Suggestion: document `class`/`style` passthrough and add a `data-soaring-mark` attribute to target.

### 12. Svelte: components are untyped JS
The package ships `index.d.ts` and svelte-check was happy, but the `.svelte` files themselves are plain JS (no `lang="ts"` / generics), so editor hovers inside them are thin. Minor.

## Bundle size
`soaring-symbols` puts the whole catalog JSON into the app bundle (React spike: ~311 kB vs ~219 kB placeholder, minified, before gzip). Fine for a demo; a lazy/split catalog (`import('soaring-symbols/airlines/VN')` style) or a "URL only" entry that skips the catalog would help apps that show a handful of airlines.

## Asset coverage seen in the demo (FYI)
- No `icon`: Etihad (EY), ANA (NH) — both rendered with the fallback badge.
- No mono icon: China Southern, EVA Air, China Eastern, China Airlines.
- No dark file: China Eastern, China Airlines, ANA logo, oneworld icon, Korean Air 1984 history marks.
- Star Alliance `branding.primary_color` is `#000000`, which makes a brand-coloured border invisible on dark backgrounds.
- Every SVG we used rendered cleanly in Chrome from 14 to 144 px.
