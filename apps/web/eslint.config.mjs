import baseConfig from '@cbrl/eslint-config'

export default [
  ...baseConfig,
  // Production code logs through `@cbrl/log` (structured, PII-redacted), never
  // raw `console.*`.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}', 'src/**/*.spec.{ts,tsx}'],
    rules: {
      'no-console': 'error',
    },
  },
  // The service-role client bypasses RLS: only route handlers under
  // src/app/api/** may use it (src/lib/service-db.ts).
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/api/**', 'src/lib/service-db.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/lib/service-db', '**/service-db'],
              message: 'The service-role client is only for route handlers under src/app/api/**.',
            },
          ],
        },
      ],
    },
  },
]
