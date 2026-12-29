import { baseConfig } from '@package/eslint-config/base'

export default [
  ...baseConfig,
  {
    ignores: [
      '**/node_modules/**',
      '.turbo/**',
      'dist/**',
      '.next/**',
      'app/**',
      'packages/**',
    ],
  },
]
