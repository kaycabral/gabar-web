// Queries against the LOCAL Supabase stack of gabar-core, through the Data
// API, as `anon` with the publishable key (the waitlist with the service
// role, as the site's route handler does): proves the columns the site reads
// are granted, the filters and the mapping. Fixtures are written with the
// local secret key into the pipeline tables and removed afterwards. The full
// grant/RLS matrix is gabar-core's pgTAP. Run: `pnpm --filter @gabar/db
// test:integration` (README: "Testes de integração").
import { createClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { GabarClient } from './client'
import type { Database } from './database.types'
import {
  countActiveByBoard,
  findDocumentPage,
  findExamBySlug,
  getExamTotals,
  joinWaitlist,
  listCities,
  listExaminingBoards,
  listPublishedExams,
  listPublishedSlugs,
  listSitemapEntries,
} from './index'

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is required (see vitest.db.config.ts)`)
  return value
}

const url = requireEnv('NEXT_PUBLIC_SUPABASE_URL')
if (!['localhost', '127.0.0.1'].includes(new URL(url).hostname)) {
  throw new Error('the integration suite only runs against the local stack')
}

const options = { auth: { persistSession: false, autoRefreshToken: false } }
const secretKey = requireEnv('SUPABASE_SECRET_KEY')
const admin = createClient(url, secretKey, options)
// The site's server client for the waitlist (apps/web/src/lib/service-db.ts).
const service: GabarClient = createClient<Database, 'web'>(url, secretKey, {
  ...options,
  db: { schema: 'web' },
})
const db: GabarClient = createClient<Database, 'web'>(
  url,
  requireEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
  { ...options, db: { schema: 'web' } },
)

const run = Math.random().toString(36).slice(2, 8)
const board = `Board ${run}`
const published = crypto.randomUUID()
const draft = crypto.randomUUID()
const email = `waitlist-${run}@example.org`

async function check(response: PromiseLike<{ error: unknown }>) {
  const { error } = await response
  if (error) throw new Error(JSON.stringify(error))
}

beforeAll(async () => {
  await check(
    admin.from('exams').insert([
      {
        id: published,
        slug: `exam-${run}`,
        name: `Published ${run}`,
        examining_board: board,
        state: 'SP',
        city: `City ${run}`,
        region: 'Southeast',
        status: 'open',
        published: true,
        vacancies: 10,
        scraped_at: '2026-11-10T12:00:00Z',
      },
      {
        id: draft,
        slug: null,
        name: `Draft ${run}`,
        examining_board: board,
        state: 'SP',
        city: `Hidden ${run}`,
        region: 'Southeast',
        status: 'open',
        published: false,
      },
    ]),
  )
  await check(
    admin.from('exam_positions').insert([
      { exam_id: published, title: 'Analyst', salary: 5000 },
      { exam_id: draft, title: 'Hidden' },
    ]),
  )
  const { data: documents, error } = await admin
    .from('exam_documents')
    .insert([
      {
        exam_id: published,
        slug: 'notice',
        title: 'Notice',
        url: `https://example.org/${run}.pdf`,
      },
      {
        exam_id: published,
        slug: 'annex',
        title: 'Annex',
        url: `https://example.org/${run}-2.pdf`,
      },
    ])
    .select('id, slug')
    .returns<{ id: number; slug: string }[]>()
  if (error) throw new Error(JSON.stringify(error))
  const notice = documents.find((d) => d.slug === 'notice')
  await check(
    admin.from('document_contents').insert({
      document_id: notice?.id,
      markdown: '# Notice',
      extracted_at: '2026-11-11T00:00:00Z',
      model_version: 'test',
    }),
  )
})

afterAll(async () => {
  await check(admin.from('exams').delete().in('id', [published, draft]))
  await check(admin.from('waitlist').delete().eq('email', email))
})

describe('reads as anon', () => {
  it('finds the published exam with its children, never the draft', async () => {
    const exam = await findExamBySlug(db, `exam-${run}`)
    expect(exam).toMatchObject({
      id: published,
      region: 'Southeast',
      scrapedAt: '2026-11-10T12:00:00.000Z',
      positions: [{ title: 'Analyst', salary: 5000 }],
    })
    expect(exam?.documents?.map((d) => [d.slug, d.hasContent])).toEqual([
      ['notice', true],
      ['annex', false],
    ])
    const page = await listPublishedExams(db, { examiningBoard: board }, 1, 12)
    expect(page.total).toBe(1)
    expect(page.exams.map((e) => e.id)).toEqual([published])
  })

  it('lists slugs, boards, cities and sitemap entries of published exams only', async () => {
    expect(await listPublishedSlugs(db)).toContain(`exam-${run}`)
    expect(await listExaminingBoards(db)).toContain(board)
    const cities = await listCities(db)
    expect(cities).toContain(`City ${run}`)
    expect(cities).not.toContain(`Hidden ${run}`)
    const sitemap = await listSitemapEntries(db)
    expect(sitemap.documents).toContainEqual({
      examSlug: `exam-${run}`,
      slug: 'notice',
      lastModified: new Date('2026-11-11T00:00:00Z'),
    })
  })

  it('reads a document page and the aggregates', async () => {
    expect(await findDocumentPage(db, `exam-${run}`, 'notice')).toMatchObject({
      markdown: '# Notice',
      extractedAt: '2026-11-11T00:00:00.000Z',
    })
    expect(await findDocumentPage(db, `exam-${run}`, 'annex')).toBeNull()
    expect(await countActiveByBoard(db, [board])).toEqual({ [board]: 1 })
    expect((await getExamTotals(db)).totalExams).toBeGreaterThanOrEqual(1)
  })
})

describe('waitlist', () => {
  it('is closed to anon', async () => {
    await expect(joinWaitlist(db, email)).rejects.toThrow('(42501)')
  })

  it('signs up with the service-role client, and a second sign-up says nothing', async () => {
    await joinWaitlist(service, `  ${email.toUpperCase()} `)
    await joinWaitlist(service, email)
    const { count } = await admin
      .from('waitlist')
      .select('id', { count: 'exact', head: true })
      .eq('email', email)
    expect(count).toBe(1)
  })

  it('rejects an invalid email', async () => {
    await expect(joinWaitlist(service, 'not-an-email')).rejects.toThrow('(22023)')
  })
})
