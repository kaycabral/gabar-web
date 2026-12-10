import { WebAnalytics } from '@/components/WebAnalytics'
import { ThemeProvider } from '@cbrl/design'
import type { Metadata, Viewport } from 'next'
import { Footer } from './_components/Footer'
import { Nav } from './_components/Nav'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://gabar.com.br'),
  title: {
    template: '%s | Gabar',
    default: 'Concursos Públicos',
  },
  description: 'Explore concursos abertos, futuros e encerrados.',
  openGraph: {
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Gabar' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider disableTransitionOnChange>
          <a
            href="#main-content"
            className="focus-visible:bg-background focus-visible:ring-ring focus-visible:text-foreground sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-(--z-toast) focus-visible:rounded-md focus-visible:px-4 focus-visible:py-2 focus-visible:ring-2"
          >
            Pular para o conteúdo
          </a>
          <Nav />
          <main id="main-content" className="flex flex-1 flex-col">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
        {process.env.VERCEL_ENV === 'production' ? <WebAnalytics /> : null}
      </body>
    </html>
  )
}
