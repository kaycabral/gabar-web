import StatusBadge from '@/components/StatusBadge'
import { toRoute } from '@/lib/route'
import { cn } from '@/lib/utils'
import type { Exam } from '@gabar/shared'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

interface CardProps {
  exam: Exam
  from?: string
  linked?: boolean
}

function formatVacancies(value: number | null | undefined): string {
  if (value == null) return '–'
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace('.', ',').replace(',0', '')}k`
  return value.toLocaleString('pt-BR')
}

function formatPriceFromSalaries(positions: Exam['positions']): string {
  const salaries = (positions ?? [])
    .map((p) => p.salary)
    .filter((s): s is number => s !== null && s > 0)
  if (salaries.length === 0) return '–'
  const max = Math.max(...salaries)
  return `R$ ${Math.round(max).toLocaleString('pt-BR')}`
}

function formatSubtitle(exam: Exam): string {
  const singlePosition = exam.positions?.length === 1 ? (exam.positions[0]?.title ?? null) : null
  const hasMultiple = exam.positions != null && exam.positions.length > 1
  const cargo = singlePosition ?? (hasMultiple ? 'Vários cargos' : null)
  const place = exam.city ?? exam.state
  return [cargo, place].filter(Boolean).join(' · ')
}

export default function Card({ exam, from, linked = true }: CardProps) {
  const href = from
    ? `/concursos/${exam.slug}?from=${encodeURIComponent(from)}`
    : `/concursos/${exam.slug}`
  const status = exam.status
  const vacancies = formatVacancies(exam.vacancies)
  const price = formatPriceFromSalaries(exam.positions)
  const subtitle = formatSubtitle(exam)

  const inner = (
    <article
      className={cn(
        'group bg-card text-card-foreground border-border relative flex h-full w-full flex-col gap-6 rounded-xl border p-5',
        'ease-standard hover:border-input transition-[box-shadow,border-color] duration-150 hover:shadow-sm',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {status ? <StatusBadge status={status} /> : <span />}
        <span className="text-meta text-muted-foreground truncate pt-1">{exam.examiningBoard}</span>
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <h2 className="text-title line-clamp-2 font-semibold tracking-tight" title={exam.name}>
          {exam.name}
        </h2>
        {subtitle && (
          <p className="text-muted-foreground line-clamp-2 text-sm" title={subtitle}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="border-border flex items-end justify-between gap-3 border-t pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs">
            {vacancies === '–' ? 'Vagas a confirmar' : `${vacancies} vagas`}
          </span>
          <span className="text-title font-semibold tracking-tight tabular-nums">{price}</span>
        </div>
        <ArrowUpRight
          aria-hidden
          className="text-muted-foreground group-hover:text-foreground size-5 shrink-0 transition-colors"
        />
      </div>
    </article>
  )

  if (linked) {
    return (
      <Link
        href={toRoute(href)}
        aria-label={`${exam.name} – ver detalhes`}
        className="focus-visible:ring-ring/50 block h-full rounded-xl outline-none focus-visible:ring-[3px]"
      >
        {inner}
      </Link>
    )
  }
  return inner
}
