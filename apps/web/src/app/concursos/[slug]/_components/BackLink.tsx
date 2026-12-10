'use client'

import { toRoute } from '@/lib/route'
import { Button } from '@cbrl/design'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function BackLink() {
  const searchParams = useSearchParams()
  const raw = searchParams.get('from') ?? ''
  const from = raw.startsWith('/') ? raw : '/concursos'

  return (
    <Button asChild variant="ghost" className="-ms-2.5">
      <Link href={toRoute(from)}>
        <ChevronLeft data-icon="inline-start" />
        Voltar
      </Link>
    </Button>
  )
}
