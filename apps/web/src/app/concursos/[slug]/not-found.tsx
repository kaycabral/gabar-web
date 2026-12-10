import { cn } from '@/lib/utils'
import { EmptyState, SITE_CONTAINER } from '@cbrl/design'
import { SearchX } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import BackLink from './_components/BackLink'

export default function ExamNotFound() {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-1 flex-col pt-4 pb-16 sm:pt-8')}>
      <nav aria-label="Navegação de volta">
        <Suspense>
          <BackLink />
        </Suspense>
      </nav>
      <h1 className="sr-only">Concurso não encontrado</h1>
      <EmptyState
        icon={<SearchX />}
        title="Concurso não encontrado"
        description="Este concurso não existe ou foi removido."
        actionSlot={<Link href="/concursos">Ver todos os concursos</Link>}
        actionPlacement="inline"
        className="flex-1 justify-center"
      />
    </div>
  )
}
