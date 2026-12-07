import { describe, expect, it, vi } from 'vitest'
import robots from './robots'
import sitemap from './sitemap'

vi.mock('@/lib/exams-api', () => ({
  getSitemapEntries: vi.fn(() => ({
    exams: [{ slug: 'tj-sp-escrevente', lastModified: new Date('2026-11-10T12:00:00Z') }],
    documents: [
      {
        examSlug: 'tj-sp-escrevente',
        slug: 'edital',
        lastModified: new Date('2026-11-02T00:00:00Z'),
      },
    ],
  })),
}))

describe('sitemap', () => {
  it('lists static pages, published exams and their documents', async () => {
    expect(await sitemap()).toEqual([
      { url: 'https://gabar.com.br' },
      { url: 'https://gabar.com.br/concursos' },
      { url: 'https://gabar.com.br/concursos/categorias' },
      {
        url: 'https://gabar.com.br/concursos/tj-sp-escrevente',
        lastModified: new Date('2026-11-10T12:00:00Z'),
      },
      {
        url: 'https://gabar.com.br/concursos/tj-sp-escrevente/documento/edital',
        lastModified: new Date('2026-11-02T00:00:00Z'),
      },
    ])
  })
})

describe('robots', () => {
  it('allows /concursos and points to the sitemap', () => {
    const result = robots()
    expect(result.rules).toContainEqual({ userAgent: '*', allow: '/' })
    expect(result.sitemap).toBe('https://gabar.com.br/sitemap.xml')
  })

  it('disallows costly crawlers but keeps search engines and link previews', () => {
    const rules = [robots().rules].flat()
    const blocked = rules.find((rule) => rule.disallow === '/')
    expect(blocked?.userAgent).toEqual(
      expect.arrayContaining(['meta-externalagent', 'meta-webindexer', 'SemrushBot']),
    )
    for (const agent of ['Googlebot', 'Bingbot', 'facebookexternalhit']) {
      expect(blocked?.userAgent).not.toContain(agent)
    }
  })
})
