import type { BrazilianRegion, Exam, ExamStatus } from '@gabar/shared'
import { BRAZIL_REGIONS } from '@gabar/shared'
import { rows, selectAll, toError, type GabarClient } from '../client'
import { EXAM_COLUMNS, hydrateExams } from './hydrate'

export type ExamListSort = 'recent' | 'salary' | 'deadline'

export interface ExamListFilters {
  search?: string
  status?: ExamStatus
  examiningBoard?: string
  salaryMin?: number
  salaryMax?: number
  region?: BrazilianRegion
  state?: string
  city?: string
  sort?: ExamListSort
}

export interface DocumentPage {
  title: string
  url: string
  /** Text kept in Postgres; null once it lives in Storage (`storagePath`). */
  markdown: string | null
  /** Path of the gzip text in Storage, read by the app. */
  storagePath: string | null
  truncated: boolean
  extractedAt: string
}

const ACCENT_CLASSES: Record<string, string> = {
  a: '[aáàâãäåÁÀÂÃÄÅ]',
  e: '[eéèêëÉÈÊË]',
  i: '[iíìîïÍÌÎÏ]',
  o: '[oóòôõöÓÒÔÕÖ]',
  u: '[uúùûüÚÙÛÜ]',
  c: '[cçÇ]',
  n: '[nñÑ]',
}

/**
 * Case- and accent-insensitive POSIX regex for a user search (`imatch`):
 * "geografia" matches "Geografía". Regex metacharacters are literal.
 */
export function accentInsensitivePattern(search: string): string {
  const base = search
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .trim()
  return Array.from(
    base,
    (c) => ACCENT_CLASSES[c] ?? c.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&'),
  ).join('')
}

/** PostgREST: the requested offset is past the last row (HTTP 416). */
const RANGE_NOT_SATISFIABLE = 'PGRST103'

/** Published exams matching `filters`, one page at a time, children hydrated. */
export async function listPublishedExams(
  db: GabarClient,
  filters: ExamListFilters,
  page: number,
  pageSize: number,
): Promise<{ exams: Exam[]; total: number }> {
  const matching = (head: boolean) => {
    let query = db.from('exams').select(EXAM_COLUMNS, { count: 'exact', head })
    if (filters.search)
      query = query.filter('name', 'imatch', accentInsensitivePattern(filters.search))
    if (filters.status) query = query.eq('status', filters.status)
    if (filters.examiningBoard) query = query.eq('examining_board', filters.examiningBoard)
    if (filters.state) {
      query = query.eq('state', filters.state)
    } else if (filters.region) {
      query = query.in('state', BRAZIL_REGIONS[filters.region])
    }
    if (filters.city) query = query.eq('city', filters.city)
    if (filters.salaryMin !== undefined && filters.salaryMin > 0) {
      query = query.gte('salary_lower_bound', filters.salaryMin)
    }
    if (filters.salaryMax !== undefined) query = query.lte('salary_lower_bound', filters.salaryMax)
    return query
  }

  const sort = filters.sort ?? 'recent'
  const last = { nullsFirst: false }
  let query = matching(false)
  if (sort === 'salary') {
    query = query.order('salary_lower_bound', { ascending: false, ...last })
  } else if (sort === 'deadline') {
    query = query.order('registration_end', { ascending: true, ...last })
  } else {
    query = query
      .order('scraped_at', { ascending: false, ...last })
      .order('registration_end', { ascending: false, ...last })
  }

  const from = (page - 1) * pageSize
  const { data, error, count } = await query.order('id').range(from, from + pageSize - 1)
  if (error?.code === RANGE_NOT_SATISFIABLE) {
    // A page past the end is an empty page for the site, which then redirects
    // using the total.
    const head = await matching(true)
    if (head.error) throw toError(head.error)
    return { exams: [], total: head.count ?? 0 }
  }
  if (error) throw toError(error)
  return { exams: await hydrateExams(db, data), total: count ?? 0 }
}

export async function listExaminingBoards(db: GabarClient): Promise<string[]> {
  const boards = await selectAll((from, to) =>
    db.from('examining_boards').select('name').order('name').range(from, to),
  )
  return boards.map((b) => b.name)
}

export async function listCities(db: GabarClient): Promise<string[]> {
  const cities = await selectAll((from, to) =>
    db.from('cities').select('name').order('name').range(from, to),
  )
  return cities.flatMap((c) => (c.name ? [c.name] : []))
}

export async function listPublishedSlugs(db: GabarClient): Promise<string[]> {
  const exams = await selectAll((from, to) =>
    db.from('exams').select('slug').not('slug', 'is', null).order('id').range(from, to),
  )
  return exams.flatMap((e) => (e.slug ? [e.slug] : []))
}

/** A published exam by slug; unpublished exams are not found. */
export async function findExamBySlug(db: GabarClient, slug: string): Promise<Exam | undefined> {
  const exams = await db.from('exams').select(EXAM_COLUMNS).eq('slug', slug).limit(1).then(rows)
  const [exam] = await hydrateExams(db, exams)
  return exam
}

export async function findDocumentPage(
  db: GabarClient,
  examSlug: string,
  documentSlug: string,
): Promise<DocumentPage | null> {
  const pages = await db
    .from('document_pages')
    .select('title, url, markdown, storage_path, truncated, extracted_at')
    .eq('exam_slug', examSlug)
    .eq('slug', documentSlug)
    .limit(1)
    .then(rows)
  const row = pages[0]
  if (!row) return null
  return {
    title: row.title,
    url: row.url,
    markdown: row.markdown,
    storagePath: row.storage_path,
    truncated: row.truncated,
    extractedAt: new Date(row.extracted_at).toISOString(),
  }
}

export interface SitemapEntries {
  exams: { slug: string; lastModified: Date }[]
  documents: { examSlug: string; slug: string; lastModified: Date }[]
}

function latest(...dates: (string | null)[]): Date {
  return new Date(Math.max(...dates.flatMap((d) => (d ? [new Date(d).getTime()] : []))))
}

/**
 * URLs worth indexing: every published exam, and each of its documents that
 * has text to render (the document page 404s otherwise).
 */
export async function listSitemapEntries(db: GabarClient): Promise<SitemapEntries> {
  const [examRows, documentRows] = await Promise.all([
    selectAll((from, to) =>
      db
        .from('exams')
        .select('slug, scraped_at, enriched_at, created_at')
        .not('slug', 'is', null)
        .order('slug')
        .range(from, to),
    ),
    selectAll((from, to) =>
      db
        .from('document_pages')
        .select('exam_slug, slug, extracted_at')
        .order('exam_slug')
        .order('slug')
        .range(from, to),
    ),
  ])
  return {
    exams: examRows.flatMap((r) =>
      r.slug
        ? [
            {
              slug: r.slug,
              // The latest of scrape and enrichment; creation when neither ran.
              lastModified:
                r.scraped_at || r.enriched_at
                  ? latest(r.scraped_at, r.enriched_at)
                  : new Date(r.created_at),
            },
          ]
        : [],
    ),
    documents: documentRows.flatMap((r) =>
      r.exam_slug && r.slug
        ? [{ examSlug: r.exam_slug, slug: r.slug, lastModified: new Date(r.extracted_at) }]
        : [],
    ),
  }
}
