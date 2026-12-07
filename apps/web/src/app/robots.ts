import { SITE_URL } from '@/lib/constants'
import type { MetadataRoute } from 'next'

// SEO-tool and AI-training crawlers walk every document page once, so caching
// never helps and each visit costs function CPU without bringing readers.
// Search engines and link previews keep full access.
const BLOCKED_CRAWLERS = [
  'meta-externalagent',
  'meta-webindexer',
  'SemrushBot',
  'AhrefsBot',
  'MJ12bot',
  'DotBot',
  'PetalBot',
  'Bytespider',
  'GPTBot',
  'CCBot',
  'ClaudeBot',
  'DataForSeoBot',
  'BLEXBot',
  'Amazonbot',
  'ImagesiftBot',
  'Barkrowler',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: BLOCKED_CRAWLERS, disallow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
