import {
  getCategoriesStats,
  getExamCountsByBoard,
  getExamCountsByRegion,
  getExaminingBoards,
  getExamsByBoard,
  getExamsByRegion,
} from '@/lib/exams-api'
import { cn } from '@/lib/utils'
import { SITE_CONTAINER, Skeleton } from '@cbrl/design'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import CardSkeleton from '../_components/CardSkeleton'
import CategoriesShell from './_components/CategoriesShell'

export const metadata: Metadata = {
  title: 'Categorias',
  description: 'Concursos públicos por região e banca organizadora.',
}

async function CategoriesContent() {
  const [examiningBoards, examsByRegion, totalsByRegion, stats] = await Promise.all([
    getExaminingBoards(),
    getExamsByRegion(),
    getExamCountsByRegion(),
    getCategoriesStats(),
  ])

  const [examsByBoard, totalsByBoard] = await Promise.all([
    getExamsByBoard(examiningBoards),
    getExamCountsByBoard(examiningBoards),
  ])

  return (
    <CategoriesShell
      examsByRegion={examsByRegion}
      examsByBoard={examsByBoard}
      totalsByRegion={totalsByRegion}
      totalsByBoard={totalsByBoard}
      boards={examiningBoards}
      stats={stats}
    />
  )
}

function CategoriesSkeleton() {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-col gap-16 pt-6 pb-16 sm:gap-20 sm:pt-10')}>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-4 w-40" />
        <div className="flex max-w-2xl flex-col gap-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-72 max-w-full" />
          </div>
          <Skeleton className="h-9 w-full" />
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, j) => (
              <li key={j} className={j >= 3 ? 'max-sm:hidden' : undefined}>
                <CardSkeleton />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoriesContent />
    </Suspense>
  )
}
