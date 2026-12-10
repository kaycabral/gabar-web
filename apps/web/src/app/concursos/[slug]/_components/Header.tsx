import StatusBadge from '@/components/StatusBadge'
import { Typography } from '@cbrl/design'
import type { Exam } from '@gabar/shared'
import ShareButton from './ShareButton'

interface HeaderProps {
  exam: Exam
}

export default function Header({ exam }: HeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <Typography variant="pageTitle" className="flex-1 text-balance">
          {exam.name}
        </Typography>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {exam.status && <StatusBadge status={exam.status} />}
          <ShareButton examName={exam.name} />
        </div>
      </div>
      <p className="text-meta text-muted-foreground">{exam.examiningBoard}</p>
    </div>
  )
}
