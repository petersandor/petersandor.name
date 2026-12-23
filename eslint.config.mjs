import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import a11y from 'eslint-plugin-jsx-a11y'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  globalIgnores(['.contentlayer/**', '.netlify/**', 'public/**', 'coverage/**']),
  js.configs.recommended,
  ...nextVitals,
  { files: ['**/*.{ts,tsx}'], extends: [nextTs] },
  {
    files: ['**/*.{jsx,tsx}'],
    rules: {
      ...a11y.flatConfigs.recommended.rules,
      'jsx-a11y/anchor-is-valid': [
        'error',
        { components: ['Link'], aspects: ['invalidHref', 'preferButton'] },
      ],
    },
  },
  prettier,
])
