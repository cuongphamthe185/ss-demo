<!--
  HAN → LON as a dotted great-circle-ish arc. On load the arc is revealed
  with `draw` (on a mask path, so the dots stay dotted) and a plane flies
  along it with a Tween; reduced motion shows the end state at once.
-->
<script lang="ts">
  import { onMount } from 'svelte'
  import { Tween } from 'svelte/motion'
  import { draw } from 'svelte/transition'
  import { cubicInOut } from 'svelte/easing'
  import { PLANE_PATH } from '../lib/icons'
  import { ms } from '../lib/motion'
  import { x } from '../state/i18n.svelte'

  interface Props {
    compact?: boolean
  }

  let { compact = false }: Props = $props()
  const uid = $props.id()

  const W = $derived(compact ? 310 : 800)
  const H = $derived(compact ? 80 : 150)
  const p0 = $derived({ x: compact ? 12 : 16, y: H - 14 })
  const p2 = $derived({ x: W - (compact ? 12 : 16), y: H - 14 })
  const p1 = $derived({ x: W / 2, y: compact ? -28 : -60 })
  const d = $derived(`M${p0.x} ${p0.y} Q${p1.x} ${p1.y} ${p2.x} ${p2.y}`)

  /** Point and heading of the quadratic Bézier at t. */
  function at(t: number) {
    const u = 1 - t
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x)
    const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y)
    return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI }
  }

  // Doha, Istanbul, Frankfurt-ish: decorative hubs along the way
  const HUBS = [0.3, 0.5, 0.66]
  const STOP = 0.76

  const progress = new Tween(0, { duration: () => ms(2400), easing: cubicInOut })
  const plane = $derived(at(progress.current))
  let shown = $state(false)

  onMount(() => {
    shown = true
    progress.target = STOP
  })
</script>

<svg
  class="arc"
  viewBox="0 0 {W} {H}"
  role="img"
  aria-label={x('routeArcLabel')}
  preserveAspectRatio="xMidYMid meet"
>
  <defs>
    <mask id="arc-reveal-{uid}" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
      {#if shown}
        <path
          {d}
          fill="none"
          stroke="#fff"
          stroke-width="10"
          in:draw={{ duration: ms(1600), easing: cubicInOut }}
        />
      {/if}
    </mask>
  </defs>

  <path
    {d}
    class="route"
    fill="none"
    mask="url(#arc-reveal-{uid})"
  />

  {#each HUBS as h (h)}
    {@const p = at(h)}
    <circle class="hub" cx={p.x} cy={p.y} r={compact ? 3 : 4} />
  {/each}

  <circle class="origin" cx={p0.x} cy={p0.y} r={compact ? 6 : 7} />
  <circle class="dest" cx={p2.x} cy={p2.y} r={compact ? 5.5 : 6.5} />

  {#if shown}
    <g transform="translate({plane.x} {plane.y}) rotate({plane.angle})">
      <path class="plane" transform="translate(-12 -12)" d={PLANE_PATH} />
    </g>
  {/if}
</svg>

<style>
  .arc {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .route {
    stroke: var(--accent);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-dasharray: 0.1 9;
  }

  .hub {
    fill: var(--line);
  }

  .origin {
    fill: var(--accent);
  }

  .dest {
    fill: var(--card);
    stroke: var(--accent);
    stroke-width: 2.5;
  }

  .plane {
    fill: var(--ink);
  }
</style>
