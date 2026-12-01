// Server-side data access for the site, through the Supabase Data API.
//
// `server-only` keeps this module out of client bundles. The site holds no
// database credential and no secret key: queries run as `anon` with the
// publishable key, and `anon` reads only the columns the `web` read model of
// gabar-core grants.

import 'server-only'

import { supabasePublicConfig } from '@cbrl/supabase'
import type { Database, ExamListFilters, GabarClient } from '@gabar/db'
import * as queries from '@gabar/db'
import type { BrazilianRegion } from '@gabar/shared'
import { createClient } from '@supabase/supabase-js'

export type { DocumentPage, ExamListFilters, ExamTotals, SitemapEntries } from '@gabar/db'

let client: GabarClient | undefined

/**
 * The anonymous client. No cookies and no session, so every read is the same
 * for every visitor: safe inside `'use cache'` and at build time, where the
 * pages are prerendered.
 */
function db(): GabarClient {
  if (client) return client
  const config = supabasePublicConfig()
  if (!config) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required',
    )
  }
  client = createClient<Database, 'web'>(config.url, config.key, {
    db: { schema: 'web' },
    // No auth module at all: requests carry only the publishable key.
    accessToken: () => Promise.resolve(null),
  })
  return client
}

/** Health probe and daily keep-alive for Supabase Free: one HEAD request to the Data API. */
export async function pingGabarDb(): Promise<void> {
  const { error } = await db().from('exam_totals').select('total_exams', { head: true })
  if (error) throw queries.toError(error)
}

export const listPublishedExams = (filters: ExamListFilters, page: number, pageSize: number) =>
  queries.listPublishedExams(db(), filters, page, pageSize)
export const listExaminingBoards = () => queries.listExaminingBoards(db())
export const listCities = () => queries.listCities(db())
export const listPublishedSlugs = () => queries.listPublishedSlugs(db())
export const listSitemapEntries = () => queries.listSitemapEntries(db())
export const findExamBySlug = (slug: string) => queries.findExamBySlug(db(), slug)
export const findDocumentPage = (examSlug: string, documentSlug: string) =>
  queries.findDocumentPage(db(), examSlug, documentSlug)

export const countActiveByRegion = (): Promise<Record<BrazilianRegion, number>> =>
  queries.countActiveByRegion(db())
export const countActiveByBoard = (boards: string[]) => queries.countActiveByBoard(db(), boards)
export const listActiveByRegion = (limit: number) => queries.listActiveByRegion(db(), limit)
export const listActiveByBoard = (boards: string[], limit: number) =>
  queries.listActiveByBoard(db(), boards, limit)
export const getExamTotals = () => queries.getExamTotals(db())
export const getMaxSalaryLowerBound = () => queries.getMaxSalaryLowerBound(db())

export const joinWaitlist = (email: string) => queries.joinWaitlist(db(), email)
