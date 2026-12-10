'use client'

import { cn } from '@/lib/utils'
import { EmptyState, SITE_CONTAINER } from '@cbrl/design'
import { TriangleAlert } from 'lucide-react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ reset }: ErrorProps) {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-1 flex-col py-16')}>
      <h1 className="sr-only">Algo deu errado</h1>
      <EmptyState
        icon={<TriangleAlert />}
        title="Algo deu errado"
        description="Ocorreu um erro inesperado. Tente novamente."
        action={{ label: 'Tentar novamente', onClick: reset }}
        actionPlacement="inline"
        className="flex-1 justify-center"
      />
    </div>
  )
}
