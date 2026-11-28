import { tokens } from '@cbrl/design/tokens'
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gabar',
    short_name: 'Gabar',
    description: 'Concursos públicos abertos no Brasil, organizados e atualizados.',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    background_color: tokens.background.hex,
    theme_color: tokens.background.hex,
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
