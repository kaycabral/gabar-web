'use client'

import { formatShortDate } from '@/lib/date'
import { Button, List, Tabs, TabsContent, TabsList, TabsTrigger, Typography } from '@cbrl/design'
import type { DocumentType, Exam, ExamDocument } from '@gabar/shared'
import { ExternalLinkIcon, EyeIcon, FileTextIcon } from 'lucide-react'
import Link from 'next/link'

const TYPE_LABELS: Record<DocumentType, string> = {
  notice: 'Editais',
  result: 'Resultados',
  'answer-key': 'Provas e Gabaritos',
  appeal: 'Recursos',
  enrollment: 'Inscrições',
  other: 'Outros',
}

const TYPE_ORDER: DocumentType[] = [
  'notice',
  'enrollment',
  'answer-key',
  'result',
  'appeal',
  'other',
]

interface DocumentsProps {
  exam: Exam
  examSlug: string
}

/** Rows open the original document in a new tab (it lives on the source's site). */
function ExternalLink({ children, ...props }: React.ComponentProps<'a'>) {
  return (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function DocumentList({ documents, examSlug }: { documents: ExamDocument[]; examSlug: string }) {
  return (
    <List
      items={documents}
      getKey={(doc) => doc.url}
      linkComponent={ExternalLink}
      renderItem={(doc) => ({
        icon: doc.format === 'link' ? <ExternalLinkIcon /> : <FileTextIcon />,
        title: doc.title,
        description: formatShortDate(doc.date),
        href: doc.url,
        linkLabel: `${doc.title} – ${formatShortDate(doc.date)} (abre em nova aba)`,
        actions:
          doc.hasContent && doc.slug ? (
            <Button asChild variant="ghost" size="sm">
              <Link
                href={`/concursos/${examSlug}/documento/${doc.slug}`}
                aria-label={`Ver conteúdo de ${doc.title}`}
              >
                <EyeIcon />
                Ver
              </Link>
            </Button>
          ) : undefined,
      })}
    />
  )
}

function groupByType(documents: ExamDocument[]): Map<DocumentType, ExamDocument[]> {
  const groups = new Map<DocumentType, ExamDocument[]>()
  for (const doc of documents) {
    const type = doc.type ?? 'other'
    const list = groups.get(type)
    if (list) {
      list.push(doc)
    } else {
      groups.set(type, [doc])
    }
  }
  return groups
}

export default function Documents({ exam, examSlug }: DocumentsProps) {
  if (!exam.documents || exam.documents.length === 0) return null

  const groups = groupByType(exam.documents)
  const orderedTypes = TYPE_ORDER.filter((type) => groups.has(type))

  return (
    <section aria-labelledby="documents-heading">
      <Typography variant="title" id="documents-heading" className="mb-3">
        Arquivos e links
      </Typography>
      {orderedTypes.length <= 1 ? (
        <DocumentList documents={exam.documents} examSlug={examSlug} />
      ) : (
        <Tabs defaultValue={orderedTypes[0]} className="gap-3">
          <TabsList variant="line">
            {orderedTypes.map((type) => (
              <TabsTrigger key={type} value={type}>
                {TYPE_LABELS[type]}
              </TabsTrigger>
            ))}
          </TabsList>
          {orderedTypes.map((type) => (
            <TabsContent key={type} value={type}>
              <DocumentList documents={groups.get(type)!} examSlug={examSlug} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  )
}
