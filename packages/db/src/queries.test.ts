// Unit tests over a fake Data API: a real supabase-js client whose `fetch`
// records each request and answers from a table of canned responses. Proves
// the requests the queries build and how the rows are mapped. The real
// grants and rows are proven by gabar-core's pgTAP and `queries.db.test.ts`.
import { createClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import type { GabarClient } from './client'
import type { Database } from './database.types'
import {
  countActiveByBoard,
  countActiveByRegion,
  findDocumentPage,
  getExamTotals,
  joinWaitlist,
  listPublishedExams,
  listPublishedSlugs,
  listSitemapEntries,
} from './index'

interface Reply {
  status?: number
  body: unknown
  headers?: Record<string, string>
}

function fakeDb(answer: (url: URL, init: RequestInit | undefined) => Reply) {
  const requests: { url: URL; method: string; body: string | null }[] = []
  const fetch = (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input)
    requests.push({
      url,
      method: init?.method ?? 'GET',
      body: typeof init?.body === 'string' ? init.body : null,
    })
    const reply = answer(url, init)
    return Promise.resolve(
      new Response(reply.status === 204 ? null : JSON.stringify(reply.body), {
        status: reply.status ?? 200,
        headers: { 'Content-Type': 'application/json', ...reply.headers },
      }),
    )
  }
  const db: GabarClient = createClient<Database, 'web'>('http://fake.test', 'publishable', {
    db: { schema: 'web' },
    accessToken: () => Promise.resolve(null),
    global: { fetch },
  })
  return { db, requests }
}

const examRow = {
  id: 'e1',
  slug: 'tj-sp',
  name: 'TJ-SP',
  examining_board: 'FGV',
  institution: null,
  state: 'SP',
  city: 'São Paulo',
  region: null,
  status: 'open',
  exam_date: null,
  result_date: null,
  possession_date: null,
  registration_start: null,
  registration_end: '2026-12-01T03:00:00+00:00',
  registration_url: null,
  notice_url: null,
  source_url: null,
  vacancies: 10,
  scraped_at: '2026-11-10T12:00:00+00:00',
  enriched_at: null,
}

describe('listPublishedExams', () => {
  it('filters, orders and pages through the Data API, then hydrates children', async () => {
    const { db, requests } = fakeDb((url) => {
      if (url.pathname.endsWith('/exams')) {
        return { body: [examRow], headers: { 'Content-Range': '0-0/41' } }
      }
      if (url.pathname.endsWith('/exam_positions')) {
        return {
          body: [
            {
              exam_id: 'e1',
              title: 'Escrevente',
              level: null,
              salary: 6000,
              vacancies: 10,
              registration_fee: null,
            },
          ],
        }
      }
      return {
        body: [
          {
            exam_id: 'e1',
            slug: 'edital',
            title: 'Edital',
            date: null,
            url: 'https://x/a.pdf',
            type: 'notice',
            format: 'file',
            has_content: true,
          },
        ],
      }
    })

    const result = await listPublishedExams(
      db,
      { search: '50%_off', region: 'South', salaryMin: 1000, sort: 'salary' },
      2,
      12,
    )

    expect(result.total).toBe(41)
    expect(result.exams).toHaveLength(1)
    const [exam] = result.exams
    expect(exam?.region).toBe('Southeast')
    expect(exam?.registrationEnd).toBe('2026-12-01T03:00:00.000Z')
    expect(exam?.positions).toEqual([
      {
        title: 'Escrevente',
        level: null,
        salary: 6000,
        vacancies: 10,
        registrationFee: null,
        subjects: null,
      },
    ])
    expect(exam?.documents?.[0]).toMatchObject({ slug: 'edital', hasContent: true })

    const list = requests[0]?.url
    expect(list?.pathname).toBe('/rest/v1/exams')
    expect(list?.searchParams.get('name')).toBe('ilike.%50\\%\\_off%')
    expect(list?.searchParams.get('state')).toBe('in.(PR,SC,RS)')
    expect(list?.searchParams.get('salary_lower_bound')).toBe('gte.1000')
    expect(list?.searchParams.get('order')).toBe('salary_lower_bound.desc.nullslast,id.asc')
    expect(list?.searchParams.get('offset')).toBe('12')
    expect(list?.searchParams.get('limit')).toBe('12')
    expect(requests[1]?.url.searchParams.get('exam_id')).toBe('in.(e1)')
  })

  it('throws the Data API error', async () => {
    const { db } = fakeDb(() => ({
      status: 401,
      body: { code: '42501', message: 'permission denied for view exams' },
    }))
    await expect(listPublishedExams(db, {}, 1, 12)).rejects.toThrow(
      'Data API: permission denied for view exams (42501)',
    )
  })
})

describe('listPublishedSlugs', () => {
  it('reads every page past the Data API row cap', async () => {
    const { db, requests } = fakeDb((url) => {
      const offset = Number(url.searchParams.get('offset') ?? 0)
      const size = offset === 0 ? 1000 : 3
      return { body: Array.from({ length: size }, (_, i) => ({ slug: `s${offset + i}` })) }
    })
    const slugs = await listPublishedSlugs(db)
    expect(slugs).toHaveLength(1003)
    expect(requests).toHaveLength(2)
    expect(requests[1]?.url.searchParams.get('offset')).toBe('1000')
  })
})

describe('findDocumentPage', () => {
  it('reads web.document_pages by exam and document slug', async () => {
    const { db, requests } = fakeDb(() => ({
      body: [
        {
          title: 'Edital',
          url: 'https://x/a.pdf',
          markdown: null,
          storage_path: 'documents/1.txt.gz',
          truncated: false,
          extracted_at: '2026-11-01T00:00:00+00:00',
        },
      ],
    }))
    const page = await findDocumentPage(db, 'tj-sp', 'edital')
    expect(page).toEqual({
      title: 'Edital',
      url: 'https://x/a.pdf',
      markdown: null,
      storagePath: 'documents/1.txt.gz',
      truncated: false,
      extractedAt: '2026-11-01T00:00:00.000Z',
    })
    expect(requests[0]?.url.searchParams.get('exam_slug')).toBe('eq.tj-sp')
    expect(requests[0]?.url.searchParams.get('slug')).toBe('eq.edital')
  })

  it('returns null when there is no such page', async () => {
    const { db } = fakeDb(() => ({ body: [] }))
    expect(await findDocumentPage(db, 'tj-sp', 'nope')).toBeNull()
  })
})

describe('listSitemapEntries', () => {
  it('uses the latest of scrape and enrichment, falling back to creation', async () => {
    const { db } = fakeDb((url) =>
      url.pathname.endsWith('/exams')
        ? {
            body: [
              {
                slug: 'a',
                scraped_at: '2026-11-01T00:00:00Z',
                enriched_at: '2026-11-05T00:00:00Z',
                created_at: '2026-10-01T00:00:00Z',
              },
              {
                slug: 'b',
                scraped_at: null,
                enriched_at: null,
                created_at: '2026-10-01T00:00:00Z',
              },
            ],
          }
        : { body: [{ exam_slug: 'a', slug: 'edital', extracted_at: '2026-11-02T00:00:00Z' }] },
    )
    const entries = await listSitemapEntries(db)
    expect(entries.exams).toEqual([
      { slug: 'a', lastModified: new Date('2026-11-05T00:00:00Z') },
      { slug: 'b', lastModified: new Date('2026-10-01T00:00:00Z') },
    ])
    expect(entries.documents).toEqual([
      { examSlug: 'a', slug: 'edital', lastModified: new Date('2026-11-02T00:00:00Z') },
    ])
  })
})

describe('stats', () => {
  const counts = [
    { state: 'SP', examining_board: 'FGV', exams: 3 },
    { state: 'RS', examining_board: 'FGV', exams: 2 },
    { state: 'RS', examining_board: 'Cebraspe', exams: 1 },
  ]

  it('sums active exams per region', async () => {
    const { db } = fakeDb(() => ({ body: counts }))
    expect(await countActiveByRegion(db)).toEqual({
      North: 0,
      Northeast: 0,
      'Central-West': 0,
      Southeast: 3,
      South: 3,
    })
  })

  it('sums active exams per requested board only', async () => {
    const { db } = fakeDb(() => ({ body: counts }))
    expect(await countActiveByBoard(db, ['FGV', 'Vunesp'])).toEqual({ FGV: 5, Vunesp: 0 })
  })

  it('reads the totals row', async () => {
    const { db } = fakeDb(() => ({
      body: [
        {
          total_exams: 7,
          active_exams: 5,
          total_vacancies: 120,
          last_sync_at: '2026-11-10T12:00:00+00:00',
        },
      ],
    }))
    expect(await getExamTotals(db)).toEqual({
      totalExams: 7,
      activeExams: 5,
      totalVacancies: 120,
      lastSyncAt: '2026-11-10T12:00:00.000Z',
    })
  })
})

describe('joinWaitlist', () => {
  it('calls web.subscribe_waitlist', async () => {
    const { db, requests } = fakeDb(() => ({ status: 204, body: null }))
    await joinWaitlist(db, 'a@b.com')
    expect(requests[0]?.method).toBe('POST')
    expect(requests[0]?.url.pathname).toBe('/rest/v1/rpc/subscribe_waitlist')
    expect(requests[0]?.body).toBe('{"email":"a@b.com"}')
  })

  it('throws when the database refuses', async () => {
    const { db } = fakeDb(() => ({
      status: 429,
      body: { code: 'PT429', message: 'too many sign-ups, try again later' },
    }))
    await expect(joinWaitlist(db, 'a@b.com')).rejects.toThrow('(PT429)')
  })
})

describe('listPublishedExams past the last page', () => {
  it('returns an empty page with the total instead of the 416', async () => {
    const { db, requests } = fakeDb((url) =>
      url.searchParams.has('offset')
        ? { status: 416, body: { code: 'PGRST103', message: 'Requested range not satisfiable' } }
        : { body: null, headers: { 'Content-Range': '*/7' } },
    )
    expect(await listPublishedExams(db, { status: 'open' }, 99, 12)).toEqual({
      exams: [],
      total: 7,
    })
    expect(requests[1]?.method).toBe('HEAD')
    expect(requests[1]?.url.searchParams.get('status')).toBe('eq.open')
  })
})
