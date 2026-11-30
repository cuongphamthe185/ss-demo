// Durations that collapse to 0 when the user prefers reduced motion.
import { prefersReducedMotion } from 'svelte/motion'

export function ms(duration: number): number {
  return prefersReducedMotion.current ? 0 : duration
}
