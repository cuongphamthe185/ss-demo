<!--
  The fallback badge (DESIGN-SPEC §1): a square the size of the mark, a 1.5px
  border in the brand color, the IATA code bold in the middle, white behind.
-->
<script lang="ts">
  import { badgeTextColor } from '../core'

  interface Props {
    code: string
    /** Brand color for the border (and the text when it reads on white). */
    color: string
    size: number | string
    /** Accessible name; `''` hides the badge from assistive tech. */
    label?: string
  }

  let { code, color, size, label }: Props = $props()

  const box = $derived(typeof size === 'number' ? `${size}px` : size)
  // AA: brand colors such as Etihad gold (2.6:1 on white) fall back to ink
  const ink = $derived(badgeTextColor(color, '#2a1a12'))
</script>

<span
  class="badge"
  style:--box={box}
  style:--brand={color}
  style:--badge-ink={ink}
  role={label === '' ? undefined : 'img'}
  aria-label={label === '' ? undefined : (label ?? code)}
  aria-hidden={label === '' ? 'true' : undefined}
>
  <span class="code" aria-hidden="true">{code}</span>
</span>

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--box);
    height: var(--box);
    border: 1.5px solid var(--brand);
    border-radius: clamp(6px, calc(var(--box) * 0.22), 12px);
    background: #ffffff;
    color: var(--badge-ink);
    container-type: size;
    overflow: hidden;
  }

  .code {
    font-family: var(--font-body);
    font-weight: 700;
    font-size: 36cqh;
    line-height: 1;
    letter-spacing: 0.02em;
  }
</style>
