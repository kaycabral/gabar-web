import { cn } from '@/lib/utils'
import { EmptyState, SITE_CONTAINER } from '@cbrl/design'
import { SearchX } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Página não encontrada' }

export default function NotFound() {
  return (
    <div className={cn(SITE_CONTAINER, 'flex flex-1 flex-col py-16')}>
      <h1 className="sr-only">Página não encontrada</h1>
      <EmptyState
        icon={<SearchX />}
        title="Página não encontrada"
        description="O endereço não existe ou foi removido."
        actionSlot={<Link href="/concursos">Ver concursos</Link>}
        actionPlacement="inline"
        className="flex-1 justify-center"
      />
    </div>
  )
}
