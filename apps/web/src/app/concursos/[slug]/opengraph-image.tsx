import { getExamBySlug } from '@/lib/exams-api'
import { tokens } from '@cbrl/design/tokens'
import { ImageResponse } from 'next/og'

export const alt = 'Concurso no Gabar'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Gabar's brand accent (globals.css --accent-brand, light theme); not part of the shared tokens.
const BRAND_ACCENT = '#e5a33c'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exam = await getExamBySlug(slug)
  const title = exam?.name ?? 'Concurso público'
  const subtitle = exam
    ? [exam.examiningBoard, exam.institution].filter(Boolean).join(' · ')
    : 'gabar.com.br'

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: tokens.background.hex,
        color: tokens.foreground.hex,
        borderTop: `16px solid ${BRAND_ACCENT}`,
      }}
    >
      <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>Gabar</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div
          style={{
            display: 'flex',
            fontSize: title.length > 80 ? 48 : 64,
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ display: 'flex', fontSize: 32, color: tokens.mutedForeground.hex }}>
            {subtitle}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', fontSize: 28, color: tokens.mutedForeground.hex }}>
        gabar.com.br/concursos
      </div>
    </div>,
    size,
  )
}
