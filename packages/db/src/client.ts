import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type { Database } from './database.types'

/**
 * Data API client bound to the `web` schema of the gabar project, typed by the
 * generated contract (`database.types.ts`, delivered by gabar-core). The site
 * holds only the publishable key: every query runs as `anon`, and `anon` reads
 * only the columns the `web` read model grants.
 */
export type GabarClient = SupabaseClient<Database, 'web'>

export type WebView<T extends keyof Database['web']['Views']> = Database['web']['Views'][T]['Row']

/** Rows the Data API returns per request (`max_rows` of the project). */
export const PAGE_LIMIT = 1000

/** Unwraps a Data API response, throwing its error. */
export function rows<T>(response: { data: T | null; error: unknown }): T {
  if (response.error) throw toError(response.error)
  if (response.data === null) throw new Error('Data API returned no data')
  return response.data
}

/** Data API errors are plain objects; make them real `Error`s for callers and logs. */
export function toError(error: unknown): Error {
  if (error instanceof Error) return error
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const code = 'code' in error && typeof error.code === 'string' ? ` (${error.code})` : ''
    return new Error(`Data API: ${String(error.message)}${code}`, { cause: error })
  }
  return new Error('Data API request failed', { cause: error })
}

/**
 * Every row of a query, page by page: the Data API caps each response at
 * `PAGE_LIMIT` rows. `page(from, to)` must apply a stable order.
 */
export async function selectAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  const all: T[] = []
  for (let from = 0; ; from += PAGE_LIMIT) {
    const chunk = rows(await page(from, from + PAGE_LIMIT - 1))
    all.push(...chunk)
    if (chunk.length < PAGE_LIMIT) return all
  }
}

/** Timestamps as `Date#toISOString()`, whatever offset format Postgres sent. */
export function isoOrNull(value: string | null): string | null {
  return value === null ? null : new Date(value).toISOString()
}
