// Breakpoints shared by the components (DESIGN-SPEC §3): <768 phone, 768–1023 tablet.
import { MediaQuery } from 'svelte/reactivity'

export const phone = new MediaQuery('(max-width: 767px)', false)
export const finePointer = new MediaQuery('(hover: hover) and (pointer: fine)', true)
