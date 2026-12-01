import { defineConfig } from 'vitest/config'

// Data API integration suite (`src/**/*.db.test.ts`) against the LOCAL Supabase
// stack of gabar-core, which owns the `web` schema. Export its URL and keys
// first (README: "Testes de integração"); the suite refuses any non-local URL.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.db.test.ts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
