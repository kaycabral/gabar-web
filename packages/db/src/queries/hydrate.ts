import type { BrazilianRegion, Exam, ExamDocument, ExamPosition } from '@gabar/shared'
import { BRAZIL_REGIONS } from '@gabar/shared'
import { isoOrNull, rows, type GabarClient, type WebView } from '../client'

/** Columns of `web.exams` the site maps into an `Exam`. */
export const EXAM_COLUMNS =
  'id, slug, name, examining_board, institution, state, city, region, status, exam_date, result_date, possession_date, registration_start, registration_end, registration_url, notice_url, source_url, vacancies, scraped_at, enriched_at'

export type ExamRow = Pick<
  WebView<'exams'>,
  | 'id'
  | 'slug'
  | 'name'
  | 'examining_board'
  | 'institution'
  | 'state'
  | 'city'
  | 'region'
  | 'status'
  | 'exam_date'
  | 'result_date'
  | 'possession_date'
  | 'registration_start'
  | 'registration_end'
  | 'registration_url'
  | 'notice_url'
  | 'source_url'
  | 'vacancies'
  | 'scraped_at'
  | 'enriched_at'
>

const REGIONS = Object.keys(BRAZIL_REGIONS).filter(
  (region): region is BrazilianRegion => region in BRAZIL_REGIONS,
)

/** The stored region, or the one the state belongs to (the view types every enum as nullable). */
function regionOf(row: Pick<ExamRow, 'region' | 'state'>): BrazilianRegion {
  if (row.region) return row.region
  const region = REGIONS.find((r) => BRAZIL_REGIONS[r].includes(row.state))
  if (!region) throw new Error(`exam without a region (state ${row.state})`)
  return region
}

/** Row → domain `Exam` without children (positions/documents are hydrated separately). */
export function toExam(row: ExamRow): Exam {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    examiningBoard: row.examining_board,
    institution: row.institution,
    state: row.state,
    city: row.city,
    region: regionOf(row),
    status: row.status ?? undefined,
    examDate: row.exam_date,
    resultDate: row.result_date,
    possessionDate: row.possession_date,
    registrationStart: isoOrNull(row.registration_start),
    registrationEnd: isoOrNull(row.registration_end),
    noticeUrl: row.notice_url,
    registrationUrl: row.registration_url,
    sourceUrl: row.source_url,
    scrapedAt: isoOrNull(row.scraped_at),
    enrichedAt: isoOrNull(row.enriched_at),
    vacancies: row.vacancies,
    positions: null,
    documents: undefined,
  }
}

/**
 * Attach positions and documents (with `hasContent`) to a page of exams in two
 * requests total, instead of one per exam. Documents: dated first (newest
 * first), then insertion order.
 */
export async function hydrateExams(db: GabarClient, examRows: ExamRow[]): Promise<Exam[]> {
  if (examRows.length === 0) return []
  const ids = examRows.map((r) => r.id)

  const [positionRows, documentRows] = await Promise.all([
    db
      .from('exam_positions')
      .select('exam_id, title, level, salary, vacancies, registration_fee')
      .in('exam_id', ids)
      .order('id')
      .then(rows),
    db
      .from('exam_documents')
      .select('exam_id, slug, title, date, url, type, format, has_content')
      .in('exam_id', ids)
      .order('date', { ascending: false, nullsFirst: false })
      .order('id')
      .then(rows),
  ])

  const positionsByExam = new Map<string, ExamPosition[]>()
  for (const p of positionRows) {
    const list = positionsByExam.get(p.exam_id) ?? []
    list.push({
      title: p.title,
      level: p.level,
      salary: p.salary,
      vacancies: p.vacancies,
      registrationFee: p.registration_fee,
      subjects: null,
    })
    positionsByExam.set(p.exam_id, list)
  }

  const documentsByExam = new Map<string, ExamDocument[]>()
  for (const d of documentRows) {
    const list = documentsByExam.get(d.exam_id) ?? []
    list.push({
      slug: d.slug,
      title: d.title,
      date: d.date,
      url: d.url,
      type: d.type,
      format: d.format,
      hasContent: d.has_content ?? false,
    })
    documentsByExam.set(d.exam_id, list)
  }

  return examRows.map((row) => ({
    ...toExam(row),
    positions: positionsByExam.get(row.id) ?? null,
    documents: documentsByExam.get(row.id),
  }))
}
