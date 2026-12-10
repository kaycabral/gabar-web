'use client'

import { Eyebrow } from '@/components/Eyebrow'
import { toRoute } from '@/lib/route'
import {
  Button,
  EmptyState,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
  Typography,
} from '@cbrl/design'
import type { Exam } from '@gabar/shared'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useId, useState } from 'react'
import Card from '../../_components/Card'

export interface CategoryTab {
  value: string
  label: string
  seeAllLabel: string
}

interface CategorySectionProps {
  index: string
  eyebrow: string
  heading: string
  description: string
  tabs: CategoryTab[]
  examsByTab: Record<string, Exam[]>
  totalsByTab?: Record<string, number>
  filterParam: 'region' | 'board'
  seeAllPrefix: string
  emptyMessage: string
}

export default function CategorySection({
  index,
  eyebrow,
  heading,
  description,
  tabs,
  examsByTab,
  totalsByTab,
  filterParam,
  seeAllPrefix,
  emptyMessage,
}: CategorySectionProps) {
  const headingId = useId()
  const firstNonEmpty =
    tabs.find((t) => (examsByTab[t.value]?.length ?? 0) > 0)?.value ?? tabs[0]?.value
  const [active, setActive] = useState(firstNonEmpty)

  if (!firstNonEmpty) return null

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-12">
        <div className="flex max-w-2xl flex-col gap-2">
          <Eyebrow index={index}>{eyebrow}</Eyebrow>
          <Typography variant="h3" as="h2" id={headingId}>
            {heading}
          </Typography>
        </div>
        <p className="text-muted-foreground max-w-xs text-sm">{description}</p>
      </header>

      <Tabs value={active} onValueChange={setActive}>
        <TabsList variant="line">
          {tabs.map((tab) => {
            const total = totalsByTab?.[tab.value]
            return (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                {total != null ? <TabsCount>{total}</TabsCount> : null}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {tabs.map((tab) => {
          const exams = examsByTab[tab.value] ?? []
          const tabHref = `/concursos?${filterParam}=${encodeURIComponent(tab.value)}`
          return (
            <TabsContent key={tab.value} value={tab.value} className="mt-4 flex flex-col gap-4">
              {exams.length === 0 ? (
                <EmptyState title={emptyMessage} className="py-10" />
              ) : (
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {exams.slice(0, 6).map((exam, i) => (
                    <li key={exam.id} className={i >= 3 ? 'max-sm:hidden' : undefined}>
                      <Card exam={exam} from="/concursos/categorias" />
                    </li>
                  ))}
                </ul>
              )}
              <Button asChild variant="ghost" className="w-fit self-end">
                <Link href={toRoute(tabHref)}>
                  {seeAllPrefix} {tab.seeAllLabel}
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
            </TabsContent>
          )
        })}
      </Tabs>
    </section>
  )
}
