import { Eyebrow } from '@/components/Eyebrow'
import type { CategoriesStats } from '@/lib/exams-api'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  StatCard,
  Typography,
} from '@cbrl/design'
import Link from 'next/link'
import { SyncIndicator } from './SyncIndicator'

interface CategoriesHeroProps {
  stats: CategoriesStats
  boardsCount: number
}

function formatVacancies(value: number): string {
  if (value >= 1000) {
    const k = (value / 1000).toFixed(1).replace('.', ',')
    return `${k.endsWith(',0') ? k.slice(0, -2) : k}k`
  }
  return value.toLocaleString('pt-BR')
}

export function CategoriesHero({ stats, boardsCount }: CategoriesHeroProps) {
  return (
    <header className="flex flex-col gap-6">
      <Breadcrumb aria-label="Navegação">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/concursos">Concursos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Categorias</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-12">
        <div className="flex max-w-2xl flex-col gap-3">
          <Eyebrow>Explore o catálogo</Eyebrow>
          <Typography variant="hero">Categorias</Typography>
          <p className="text-muted-foreground text-body text-pretty">
            Concursos organizados por região do Brasil e por banca examinadora. Comece pelo recorte
            que faz mais sentido para você.
          </p>
        </div>
        <SyncIndicator lastSyncAt={stats.lastSyncAt} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Regiões" value="5" hint="Norte ao Sul" />
        <StatCard
          label="Bancas"
          value={boardsCount.toLocaleString('pt-BR')}
          hint="Principais e regionais"
        />
        <StatCard
          label="Concursos"
          value={stats.activeExams.toLocaleString('pt-BR')}
          hint="Abertos ou em breve"
        />
        <StatCard
          label="Vagas totais"
          value={formatVacancies(stats.totalVacancies)}
          hint="Editais publicados"
        />
      </div>
    </header>
  )
}
