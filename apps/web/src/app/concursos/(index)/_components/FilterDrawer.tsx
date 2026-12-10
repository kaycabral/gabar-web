'use client'

import { makeDefaultFilters } from '@/app/concursos/(index)/_hooks/useFilters'
import { Slider } from '@/components/ui/slider'
import { REGION_LABELS, STATUS_LABELS } from '@/lib/constants'
import type { FilterState } from '@/lib/filters'
import { formatSalary } from '@/lib/salary'
import {
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@cbrl/design'
import type { BrazilianRegion, ExamStatus } from '@gabar/shared'
import { BRAZIL_REGIONS } from '@gabar/shared'
import { useEffect, useState } from 'react'

interface FilterDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  cities: string[]
  examiningBoards: string[]
  salaryMax: number
  resultCount: number
}

const ALL_STATES = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
]

const REGIONS = Object.keys(BRAZIL_REGIONS) as BrazilianRegion[]
const STATUS_ORDER: ExamStatus[] = ['open', 'upcoming', 'closed']

interface FieldSelectProps {
  id: string
  label: string
  value: string | undefined
  onChange: (value: string | undefined) => void
  placeholder: string
  options: { value: string; label: string }[]
}

function FieldSelect({ id, label, value, onChange, placeholder, options }: FieldSelectProps) {
  return (
    <Field className="min-w-0">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        value={value ?? '_none'}
        onValueChange={(val) => onChange(val === '_none' ? undefined : val)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_none">{placeholder}</SelectItem>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

export default function FilterDrawer({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  cities,
  examiningBoards,
  salaryMax,
  resultCount,
}: FilterDrawerProps) {
  // Draft state: filters are only committed on "Aplicar"
  const [draft, setDraft] = useState<FilterState>(filters)

  useEffect(() => {
    if (open) setDraft(filters)
  }, [open, filters])

  const salaryActive = draft.salaryMin > 0 || draft.salaryMax < salaryMax
  const hasActive =
    draft.status !== undefined ||
    draft.examiningBoard !== undefined ||
    salaryActive ||
    draft.region !== undefined ||
    draft.state !== undefined ||
    draft.city !== undefined

  function apply() {
    onFiltersChange(draft)
    onOpenChange(false)
  }

  function reset() {
    setDraft({
      ...makeDefaultFilters(salaryMax),
      search: draft.search,
      sort: draft.sort,
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" closeLabel="Fechar filtros" className="gap-0">
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
          <SheetDescription>
            Filtre por banca, status, remuneração, região, estado e cidade.
          </SheetDescription>
        </SheetHeader>

        <FieldGroup className="flex-1 overflow-y-auto px-4 py-2">
          <FieldSelect
            id="board"
            label="Banca organizadora"
            value={draft.examiningBoard}
            onChange={(val) => setDraft((d) => ({ ...d, examiningBoard: val }))}
            placeholder="Todas as bancas"
            options={examiningBoards.map((b) => ({ value: b, label: b }))}
          />

          <FieldSelect
            id="status"
            label="Status"
            value={draft.status}
            onChange={(val) =>
              setDraft((d) => ({ ...d, status: STATUS_ORDER.find((status) => status === val) }))
            }
            placeholder="Todos os status"
            options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          />

          <Field>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <FieldLabel id="salary-range-label">Remuneração</FieldLabel>
              <span className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
                {formatSalary(draft.salaryMin)} – {formatSalary(draft.salaryMax)}
              </span>
            </div>
            <Slider
              aria-labelledby="salary-range-label"
              min={0}
              max={salaryMax}
              step={500}
              value={[draft.salaryMin, draft.salaryMax]}
              onValueChange={(v) => {
                const [min, max] = v as [number, number]
                setDraft((d) => ({ ...d, salaryMin: min, salaryMax: max }))
              }}
              className="py-2"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <FieldSelect
              id="region"
              label="Região"
              value={draft.region}
              onChange={(val) =>
                setDraft((d) => ({ ...d, region: val as BrazilianRegion | undefined }))
              }
              placeholder="Todas"
              options={REGIONS.map((r) => ({ value: r, label: REGION_LABELS[r] }))}
            />
            <FieldSelect
              id="state"
              label="Estado"
              value={draft.state}
              onChange={(val) => setDraft((d) => ({ ...d, state: val }))}
              placeholder="Todos"
              options={ALL_STATES.map((s) => ({ value: s, label: s }))}
            />
          </div>

          <FieldSelect
            id="city"
            label="Cidade"
            value={draft.city}
            onChange={(val) => setDraft((d) => ({ ...d, city: val }))}
            placeholder="Todas as cidades"
            options={cities.map((c) => ({ value: c, label: c }))}
          />
        </FieldGroup>

        <SheetFooter className="border-border border-t">
          <Button type="button" size="lg" onClick={apply}>
            Aplicar · {resultCount.toLocaleString('pt-BR')} concursos
          </Button>
          <Button type="button" variant="ghost" size="lg" onClick={reset} disabled={!hasActive}>
            Redefinir filtros
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
