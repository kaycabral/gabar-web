import { SITE_URL } from '@/lib/constants'
import { getDocumentBySlug, getExamBySlug } from '@/lib/exams-api'
import { cn } from '@/lib/utils'
import {
  Badge,
  Banner,
  Button,
  Container,
  Prose,
  SITE_CONTAINER,
  Skeleton,
  Typography,
} from '@cbrl/design'
import { ChevronLeftIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import Markdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'
import ScrollToTop from './_components/ScrollToTop'

interface PageProps {
  params: Promise<{ slug: string; documentSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, documentSlug } = await params
  const [exam, doc] = await Promise.all([
    getExamBySlug(slug),
    getDocumentBySlug(slug, documentSlug),
  ])
  if (!exam || !doc) return {}
  const url = `${SITE_URL}/concursos/${slug}/documento/${documentSlug}`
  return {
    title: `${doc.title} — ${exam.name}`,
    description: `${doc.title} do concurso ${exam.name} (${exam.examiningBoard})`,
    alternates: { canonical: url },
    openGraph: {
      title: `${doc.title} — ${exam.name}`,
      description: `${doc.title} do concurso ${exam.name} (${exam.examiningBoard})`,
      url,
      siteName: 'Gabar',
      locale: 'pt_BR',
      type: 'article',
    },
  }
}

export async function generateStaticParams() {
  return [{ slug: '_placeholder_', documentSlug: '_placeholder_' }]
}

async function DocumentContent({ params }: PageProps) {
  const { slug, documentSlug } = await params
  const [exam, doc] = await Promise.all([
    getExamBySlug(slug),
    getDocumentBySlug(slug, documentSlug),
  ])

  if (!exam || !doc) {
    notFound()
  }

  return (
    <>
      <nav aria-label="Navegação de volta" className="mb-4 flex items-center justify-between">
        <Button asChild variant="ghost" className="-ms-2.5">
          <Link href={`/concursos/${slug}`}>
            <ChevronLeftIcon data-icon="inline-start" />
            Voltar ao concurso
          </Link>
        </Button>
        {process.env.NODE_ENV === 'development' && (
          <Badge asChild tone="warning">
            <a href={doc.url} target="_blank" rel="noopener noreferrer">
              [DEV] Ver original
            </a>
          </Badge>
        )}
      </nav>

      <header className="mb-8 flex flex-col gap-3">
        <Typography variant="pageTitle" className="text-balance">
          {doc.title}
        </Typography>
        {doc.truncated && (
          <Banner tone="warning">
            Este documento pode estar incompleto — o conteúdo foi truncado durante a conversão.
          </Banner>
        )}
      </header>

      <article>
        <Prose>
          <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
            {doc.markdown}
          </Markdown>
        </Prose>
      </article>
    </>
  )
}

function DocumentSkeleton() {
  return (
    <>
      <nav className="mb-4">
        <Skeleton className="h-8 w-48" />
      </nav>
      <header className="mb-8">
        <Skeleton className="h-9 w-2/3" />
      </header>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </>
  )
}

export default function DocumentPage({ params }: PageProps) {
  return (
    <div className={cn(SITE_CONTAINER, 'pt-4 pb-16 sm:pt-8')}>
      <Container size="prose">
        <Suspense fallback={<DocumentSkeleton />}>
          <DocumentContent params={params} />
        </Suspense>
      </Container>
      <ScrollToTop />
    </div>
  )
}
