import type { ExamFilters } from '@/lib/exams-api'
import {
  getCities,
  getExaminingBoards,
  getExamsPaginated,
  getGlobalSalaryMax,
  PAGE_SIZE,
} from '@/lib/exams-api'
import type { ExamSort } from '@/lib/filters'
import { DEFAULT_SORT } from '@/lib/filters'
import { cn } from '@/lib/utils'
import { SITE_CONTAINER, Skeleton } from '@cbrl/design'
import type { BrazilianRegion } from '@gabar/shared'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import CardSkeleton from '../_components/CardSkeleton'
import ExamsShell from './_components/ExamsShell'

const VALID_SORTS: readonly ExamSort[] = ['recent', 'salary', 'deadline'] as const

export const metadata: Metadata = {
  title: 'Concursos',
  description: 'Lista de concursos públicos.',
  // Filters and pagination live in the query string; index the bare listing.
  alternates: { canonical: '/concursos' },
}

interface PageProps {
  searchParams: Promise<Record<string, string>>
}

async function ExamListContent({ searchParams }: PageProps) {
  const params = await searchParams

  const rawSort = params.sort as string | undefined
  const sort: ExamSort =
    rawSort && (VALID_SORTS as readonly string[]).includes(rawSort)
      ? (rawSort as ExamSort)
      : DEFAULT_SORT

  const filters: ExamFilters = {
    search: params.q || undefined,
    status: (params.status as ExamFilters['status']) || undefined,
    examiningBoard: params.board || undefined,
    salaryMin: params.salaryMin ? Number(params.salaryMin) : undefined,
    salaryMax: params.salaryMax ? Number(params.salaryMax) : undefined,
    region: (params.region as BrazilianRegion) || undefined,
    state: params.state || undefined,
    city: params.city || undefined,
    sort,
  }

  const page = Math.max(1, Number(params.page) || 1)

  const [{ exams, total }, cities, examiningBoards, globalSalaryMax] = await Promise.all([
    getExamsPaginated(filters, page),
    getCities(),
    getExaminingBoards(),
    getGlobalSalaryMax(),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  if (total > 0 && page > totalPages) {
    const sp = new URLSearchParams(params)
    sp.set('page', String(totalPages))
    redirect(`/concursos?${sp.toString()}`)
  }

  return (
    <ExamsShell
      exams={exams}
      cities={cities}
      examiningBoards={examiningBoards}
      page={page}
      totalPages={totalPages}
      total={total}
      salaryMax={globalSalaryMax}
    />
  )
}

export default function ExamsPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className={cn(SITE_CONTAINER, 'flex flex-col gap-6 pt-6 pb-16 sm:pt-10')}>
          <Skeleton className="h-4 w-36" />
          <div className="flex max-w-2xl flex-col gap-3">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-10 w-full max-w-lg" />
            <Skeleton className="h-5 w-full max-w-xl" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-11 w-full rounded-full md:h-8 md:max-w-md md:rounded-md" />
            <Skeleton className="h-8 w-24 shrink-0" />
          </div>
          <div className="border-border flex items-center justify-between border-b pb-3">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-7 w-28" />
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <li key={i} className={i >= 3 ? 'max-sm:hidden' : undefined}>
                <CardSkeleton />
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <ExamListContent searchParams={searchParams} />
    </Suspense>
  )
}
