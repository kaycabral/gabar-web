'use client'

import { cn } from '@/lib/utils'
import { EmptyState, SITE_CONTAINER } from '@cbrl/design'
import { TriangleAlert } from 'lucide-react'
import { Suspense } from 'react'
import BackLink from './_components/BackLink'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ExamDetailError({ reset }: ErrorProps) {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-1 flex-col pt-4 pb-16 sm:pt-8')}>
      <nav aria-label="Navegação de volta">
        <Suspense>
          <BackLink />
        </Suspense>
      </nav>
      <h1 className="sr-only">Erro ao carregar concurso</h1>
      <EmptyState
        icon={<TriangleAlert />}
        title="Erro ao carregar concurso"
        description="Ocorreu um erro inesperado. Tente novamente."
        action={{ label: 'Tentar novamente', onClick: reset }}
        actionPlacement="inline"
        className="flex-1 justify-center"
      />
    </div>
  )
}
