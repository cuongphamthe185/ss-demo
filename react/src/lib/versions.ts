// Package versions shown in the footer and the Component Lab, read from the
// installed packages' own package.json (named imports: only these fields are
// bundled).
import { version as reactVersion } from 'react'
import { name as componentsName, version as componentsVersion } from '@soaring-symbols/react/package.json'
import { name as catalogName, version as catalogVersion } from 'soaring-symbols/package.json'

export const VERSIONS = {
  components: { name: componentsName, version: componentsVersion },
  catalog: { name: catalogName, version: catalogVersion },
  react: reactVersion,
} as const
