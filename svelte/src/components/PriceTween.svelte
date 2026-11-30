<!-- A price that tweens to its new value (date change), in the locale's currency. -->
<script lang="ts">
  import { Tween } from 'svelte/motion'
  import { cubicOut } from 'svelte/easing'
  import { formatPrice, type Price } from '../core'
  import { ms } from '../lib/motion'
  import { i18n } from '../state/i18n.svelte'

  interface Props {
    price: Price
  }

  let { price }: Props = $props()

  const value = Tween.of(() => ({ usd: price.usd, vnd: price.vnd }), {
    duration: () => ms(450),
    easing: cubicOut,
  })

  const shown = $derived({
    usd: Math.round(value.current.usd),
    vnd: Math.round(value.current.vnd / 10_000) * 10_000,
  })
</script>

<span class="tabular"
  ><span aria-hidden="true">{formatPrice(shown, i18n.locale)}</span><span class="visually-hidden"
    >{formatPrice(price, i18n.locale)}</span
  ></span
>
