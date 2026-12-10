import { STATUS_LABELS } from '@/lib/constants'
import { Badge, StatusDot } from '@cbrl/design'
import type { ExamStatus } from '@gabar/shared'

// Exam status on the DS semantic tones: open = success, upcoming = info,
// ongoing = warning, closed = neutral. Badge and dot share the tone.
const STATUS_TONE = {
  open: 'success',
  upcoming: 'info',
  ongoing: 'warning',
  closed: 'neutral',
} as const satisfies Record<ExamStatus, string>

interface StatusBadgeProps {
  status: ExamStatus
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge tone={STATUS_TONE[status]}>
      <StatusDot tone={STATUS_TONE[status]} size="sm" />
      {STATUS_LABELS[status]}
    </Badge>
  )
}
