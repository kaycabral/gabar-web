import { BrandMark } from '@/components/BrandMark'
import { FooterLinkColumn, type FooterLink } from '@/components/landing/FooterLinkColumn'
import { cn } from '@/lib/utils'
import { SITE_CONTAINER, SiteBrand, Typography } from '@cbrl/design'

export function Footer() {
  const siteMap: { title: string; links: FooterLink[] }[] = [
    {
      title: 'Concursos',
      links: [
        { label: 'Categorias', href: '/concursos/categorias' },
        { label: 'Todos os concursos', href: '/concursos' },
      ],
    },
    {
      title: 'Institucional',
      links: [
        { label: 'Como funciona', href: '/#metodo' },
        { label: 'Funcionalidades', href: '/#produto' },
        { label: 'Comparativo', href: '/#comparativo' },
        { label: 'FAQ', href: '/#faq' },
      ],
    },
    {
      title: 'Sobre',
      links: [
        { label: 'Minha história', href: '/#historia' },
        { label: 'Linkedin', href: 'https://www.linkedin.com/in/kayroncabral/', external: true },
        { label: 'Contato', href: 'mailto:kayron@gabar.com.br' },
        { label: 'Privacidade', href: '/privacidade' },
        { label: 'Termos', href: '/termos' },
      ],
    },
  ]

  return (
    <footer className="border-border bg-background text-foreground border-t">
      <div className={cn(SITE_CONTAINER, 'pt-16 pb-10 sm:pt-20')}>
        <div className="flex flex-col gap-12 pb-14 lg:flex-row lg:justify-between lg:gap-24">
          <div className="flex max-w-md flex-col gap-4">
            <SiteBrand href="/" mark={<BrandMark />} className="w-fit">
              gabar
            </SiteBrand>
            <Typography variant="muted" className="text-pretty">
              A plataforma all-in-one de concursos com IA. Menos caos, mais método. Feito em Manaus
              para concurseiros de todo o Brasil.
            </Typography>
          </div>

          <div className="grid grid-cols-2 gap-x-16 gap-y-10 sm:grid-cols-3 lg:gap-x-24">
            {siteMap.map((section) => (
              <FooterLinkColumn key={section.title} title={section.title} links={section.links} />
            ))}
          </div>
        </div>

        <div className="border-border flex flex-col justify-between gap-4 border-t pt-8 sm:flex-row sm:items-center">
          <p className="text-meta text-muted-foreground">
            © 2026 Gabar · Feito com{' '}
            <span className="text-brand" aria-hidden>
              ♥
            </span>{' '}
            por{' '}
            <a
              href="https://www.linkedin.com/in/kayroncabral"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-muted-foreground underline-offset-4 transition-colors hover:underline"
            >
              Kayron Cabral
            </a>
          </p>
          <p className="text-meta text-muted-foreground">Manaus · Brasil</p>
        </div>
      </div>
    </footer>
  )
}
