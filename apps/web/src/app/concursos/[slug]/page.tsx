import StatusBadge from '@/components/StatusBadge'
import { SITE_URL } from '@/lib/constants'
import { examDescription } from '@/lib/exam-description'
import { getAllExamSlugs, getExamBySlug } from '@/lib/exams-api'
import { cn } from '@/lib/utils'
import { Badge, Button, SITE_CONTAINER, Skeleton } from '@cbrl/design'
import { ChevronLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import BackLink from './_components/BackLink'
import Documents from './_components/Documents'
import Header from './_components/Header'
import Info from './_components/Info'
import Positions from './_components/Positions'
import ShareButton from './_components/ShareButton'

function BackLinkFallback() {
  return (
    <Button variant="ghost" className="-ms-2.5" disabled>
      <ChevronLeft data-icon="inline-start" />
      Voltar
    </Button>
  )
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const exam = await getExamBySlug(slug)
  if (!exam) return {}
  const description = examDescription(exam)
  const url = `${SITE_URL}/concursos/${slug}`
  return {
    title: exam.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: exam.name,
      description,
      url,
      siteName: 'Gabar',
      locale: 'pt_BR',
      type: 'website',
    },
  }
}

export async function generateStaticParams() {
  const slugs = await getAllExamSlugs()
  if (slugs.length === 0) return [{ slug: '_placeholder_' }]
  return slugs.map((slug) => ({ slug }))
}

async function ExamContent({ params }: PageProps) {
  const { slug } = await params
  const exam = await getExamBySlug(slug)

  if (!exam) {
    notFound()
  }

  return (
    <>
      <nav aria-label="Navegação de volta" className="mb-4 flex items-center justify-between">
        <Suspense fallback={<BackLinkFallback />}>
          <BackLink />
        </Suspense>
        <div className="flex items-center gap-2">
          {process.env.NODE_ENV === 'development' && exam.sourceUrl && (
            <Badge asChild tone="warning">
              <a href={exam.sourceUrl} target="_blank" rel="noopener noreferrer">
                [DEV] Ver fonte
              </a>
            </Badge>
          )}
          <div className="flex items-center gap-2 sm:hidden">
            {exam.status && <StatusBadge status={exam.status} />}
            <ShareButton examName={exam.name} />
          </div>
        </div>
      </nav>

      <div className="flex flex-col gap-8">
        <Header exam={exam} />
        <Info exam={exam} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <aside className="lg:col-start-3 lg:row-span-2 lg:row-start-1">
            <Documents exam={exam} examSlug={slug} />
          </aside>
          <div className="lg:col-span-2">
            <Positions exam={exam} />
          </div>
        </div>
      </div>
    </>
  )
}

function ExamContentSkeleton() {
  return (
    <>
      <nav className="mb-4 flex items-center justify-between">
        <BackLinkFallback />
        <div className="flex items-center gap-2 sm:hidden">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="size-8" />
        </div>
      </nav>

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-8 w-2/3 sm:h-9" />
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-8 w-32" />
            </div>
          </div>
          <Skeleton className="h-5 w-40" />
        </div>
        <Skeleton className="h-32 rounded-xl" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl lg:col-start-3 lg:row-start-1" />
        </div>
      </div>
    </>
  )
}

export default function DetailPage({ params }: PageProps) {
  return (
    <div className={cn(SITE_CONTAINER, 'pt-4 pb-16 sm:pt-8')}>
      <Suspense fallback={<ExamContentSkeleton />}>
        <ExamContent params={params} />
      </Suspense>
    </div>
  )
}
