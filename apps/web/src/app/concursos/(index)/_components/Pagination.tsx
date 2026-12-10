'use client'

import { Pagination as PaginationControl } from '@cbrl/design'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}

const LABELS = {
  root: 'Paginação',
  previous: 'Página anterior',
  next: 'Próxima página',
  page: (page: number) => `Página ${page}`,
}

/** The listing's range ("Mostrando 1–12 de 340") and the DS page control. */
export default function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: PaginationProps) {
  if (total === 0) return null
  const rangeStart = (page - 1) * pageSize + 1
  const rangeEnd = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-4 pt-4 sm:flex-row">
      <p className="text-muted-foreground text-sm tabular-nums">
        Mostrando {rangeStart}–{rangeEnd} de {total.toLocaleString('pt-BR')}
      </p>
      <PaginationControl
        page={page}
        pageCount={totalPages}
        labels={LABELS}
        onPageChange={(next) => {
          if (next === page) return
          onPageChange(next)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </div>
  )
}
