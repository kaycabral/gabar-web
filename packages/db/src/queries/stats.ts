import type { BrazilianRegion, Exam } from '@gabar/shared'
import { BRAZIL_REGIONS } from '@gabar/shared'
import { isoOrNull, rows, selectAll, type GabarClient } from '../client'
import { EXAM_COLUMNS, hydrateExams } from './hydrate'

const REGIONS = [
  'North',
  'Northeast',
  'Central-West',
  'Southeast',
  'South',
] as const satisfies readonly BrazilianRegion[]

function emptyByRegion<T>(make: () => T): Record<BrazilianRegion, T> {
  return {
    North: make(),
    Northeast: make(),
    'Central-West': make(),
    Southeast: make(),
    South: make(),
  }
}

/** Active (not closed) published exams per state and board, from `web.active_exam_counts`. */
function activeCounts(db: GabarClient) {
  return selectAll((from, to) =>
    db
      .from('active_exam_counts')
      .select('state, examining_board, exams')
      .order('state')
      .order('examining_board')
      .range(from, to),
  )
}

export async function countActiveByRegion(
  db: GabarClient,
): Promise<Record<BrazilianRegion, number>> {
  const counts = emptyByRegion(() => 0)
  const rowsByState = await activeCounts(db)
  for (const region of REGIONS) {
    const states = new Set(BRAZIL_REGIONS[region])
    for (const row of rowsByState) if (states.has(row.state)) counts[region] += row.exams ?? 0
  }
  return counts
}

export async function countActiveByBoard(
  db: GabarClient,
  boards: string[],
): Promise<Record<string, number>> {
  const counts: Record<string, number> = Object.fromEntries(boards.map((b) => [b, 0]))
  if (boards.length === 0) return counts
  for (const row of await activeCounts(db)) {
    if (row.examining_board in counts) {
      counts[row.examining_board] = (counts[row.examining_board] ?? 0) + (row.exams ?? 0)
    }
  }
  return counts
}

/** Most relevant active exams (latest registration end first) of one region or board. */
async function topActive(
  db: GabarClient,
  where: { states: string[] } | { board: string },
  limit: number,
): Promise<Exam[]> {
  let query = db.from('exams').select(EXAM_COLUMNS).or('status.is.null,status.neq.closed')
  query =
    'states' in where ? query.in('state', where.states) : query.eq('examining_board', where.board)
  const examRows = await query
    .order('registration_end', { ascending: false, nullsFirst: false })
    .order('id')
    .limit(limit)
    .then(rows)
  return hydrateExams(db, examRows)
}

export async function listActiveByRegion(
  db: GabarClient,
  limit: number,
): Promise<Record<BrazilianRegion, Exam[]>> {
  const result = emptyByRegion((): Exam[] => [])
  await Promise.all(
    REGIONS.map(async (region) => {
      result[region] = await topActive(db, { states: BRAZIL_REGIONS[region] }, limit)
    }),
  )
  return result
}

export async function listActiveByBoard(
  db: GabarClient,
  boards: string[],
  limit: number,
): Promise<Record<string, Exam[]>> {
  const entries = await Promise.all(
    boards.map(async (board) => [board, await topActive(db, { board }, limit)] as const),
  )
  return Object.fromEntries(entries)
}

export interface ExamTotals {
  totalExams: number
  activeExams: number
  totalVacancies: number
  lastSyncAt: string | null
}

/** Landing + categories counters, from the one-row `web.exam_totals`. */
export async function getExamTotals(db: GabarClient): Promise<ExamTotals> {
  const totals = await db
    .from('exam_totals')
    .select('total_exams, active_exams, total_vacancies, last_sync_at')
    .then(rows)
  const row = totals[0]
  return {
    totalExams: row?.total_exams ?? 0,
    activeExams: row?.active_exams ?? 0,
    totalVacancies: row?.total_vacancies ?? 0,
    lastSyncAt: isoOrNull(row?.last_sync_at ?? null),
  }
}

/** Highest `salary_lower_bound` among published exams, or null when there is none. */
export async function getMaxSalaryLowerBound(db: GabarClient): Promise<number | null> {
  const top = await db
    .from('exams')
    .select('salary_lower_bound')
    .not('salary_lower_bound', 'is', null)
    .order('salary_lower_bound', { ascending: false })
    .limit(1)
    .then(rows)
  return top[0]?.salary_lower_bound ?? null
}
