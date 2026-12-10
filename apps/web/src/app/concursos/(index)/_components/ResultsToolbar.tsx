'use client'

import { REGION_LABELS, STATUS_LABELS } from '@/lib/constants'
import type { ExamSort, FilterState } from '@/lib/filters'
import { SORT_LABELS } from '@/lib/filters'
import { formatSalary } from '@/lib/salary'
import { Button, SortMenu } from '@cbrl/design'
import { X } from 'lucide-react'

type ChipKey = 'status' | 'examiningBoard' | 'region' | 'state' | 'city' | 'salary'

interface ResultsToolbarProps {
  total: number
  filters: FilterState
  salaryMax: number
  hasActiveFilters: boolean
  onClearFilter: (key: ChipKey) => void
  onClearAll: () => void
  onSortChange: (sort: ExamSort) => void
}

const SORT_OPTIONS = (Object.entries(SORT_LABELS) as [ExamSort, string][]).map(
  ([value, label]) => ({ value, label }),
)

export default function ResultsToolbar({
  total,
  filters,
  salaryMax,
  hasActiveFilters,
  onClearFilter,
  onClearAll,
  onSortChange,
}: ResultsToolbarProps) {
  const chips: { key: ChipKey; label: string }[] = []
  if (filters.examiningBoard) chips.push({ key: 'examiningBoard', label: filters.examiningBoard })
  if (filters.status) chips.push({ key: 'status', label: STATUS_LABELS[filters.status] })
  if (filters.region) chips.push({ key: 'region', label: REGION_LABELS[filters.region] })
  if (filters.state) chips.push({ key: 'state', label: filters.state })
  if (filters.city) chips.push({ key: 'city', label: filters.city })
  if (filters.salaryMin > 0 || filters.salaryMax < salaryMax) {
    const label =
      filters.salaryMax < salaryMax
        ? `${formatSalary(filters.salaryMin)} – ${formatSalary(filters.salaryMax)}`
        : `${formatSalary(filters.salaryMin)}+`
    chips.push({ key: 'salary', label })
  }

  return (
    <div className="border-border flex flex-col gap-3 border-b pb-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          <span className="text-foreground font-semibold tabular-nums">
            {total.toLocaleString('pt-BR')}
          </span>{' '}
          {total === 1 ? 'concurso encontrado' : 'concursos encontrados'}
        </p>
        <SortMenu
          label="Ordenar por"
          options={SORT_OPTIONS}
          value={filters.sort}
          onValueChange={(value) => onSortChange(value as ExamSort)}
        />
      </div>

      {chips.length > 0 ? (
        <ul aria-label="Filtros ativos" className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <li key={chip.key}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onClearFilter(chip.key)}
                aria-label={`Remover filtro ${chip.label}`}
              >
                {chip.label}
                <X data-icon="inline-end" />
              </Button>
            </li>
          ))}
          {hasActiveFilters ? (
            <li>
              <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
                Limpar
              </Button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}
