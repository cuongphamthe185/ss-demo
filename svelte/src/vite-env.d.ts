/// <reference types="svelte" />
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SIBLING_URL?: string
  readonly VITE_MARKS_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
