import { EmptyState } from '@cbrl/design'
import type { Exam } from '@gabar/shared'
import { SearchX } from 'lucide-react'
import Card from '../../_components/Card'

interface ListProps {
  exams: Exam[]
  listingSearch?: string
  showReset?: boolean
  onReset?: () => void
}

export default function List({ exams, listingSearch, showReset, onReset }: ListProps) {
  if (exams.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Nenhum concurso encontrado"
        description="Tente ajustar os filtros ou ampliar a busca para ver mais resultados."
        action={showReset && onReset ? { label: 'Redefinir filtros', onClick: onReset } : undefined}
        actionPlacement="inline"
      />
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {exams.map((exam) => (
        <li key={exam.id}>
          <Card exam={exam} from={listingSearch ? `/concursos?${listingSearch}` : undefined} />
        </li>
      ))}
    </ul>
  )
}
