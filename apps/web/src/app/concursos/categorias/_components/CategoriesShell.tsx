import type { CategoriesStats } from '@/lib/exams-api'
import { cn } from '@/lib/utils'
import { SITE_CONTAINER } from '@cbrl/design'
import type { BrazilianRegion, Exam } from '@gabar/shared'
import { AlertsCTA } from './AlertsCTA'
import BoardTabs from './BoardTabs'
import { CategoriesHero } from './CategoriesHero'
import RegionTabs from './RegionTabs'

interface CategoriesShellProps {
  examsByRegion: Record<BrazilianRegion, Exam[]>
  examsByBoard: Record<string, Exam[]>
  totalsByRegion: Record<BrazilianRegion, number>
  totalsByBoard: Record<string, number>
  boards: string[]
  stats: CategoriesStats
}

export default function CategoriesShell({
  examsByRegion,
  examsByBoard,
  totalsByRegion,
  totalsByBoard,
  boards,
  stats,
}: CategoriesShellProps) {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-col gap-16 pt-6 pb-16 sm:gap-20 sm:pt-10')}>
      <CategoriesHero stats={stats} boardsCount={boards.length} />
      <RegionTabs examsByRegion={examsByRegion} totalsByRegion={totalsByRegion} />
      <BoardTabs examsByBoard={examsByBoard} boards={boards} totalsByBoard={totalsByBoard} />
      <AlertsCTA />
    </div>
  )
}
