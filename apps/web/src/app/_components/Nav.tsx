'use client'

import { BrandMark } from '@/components/BrandMark'
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SiteBrand,
  SiteHeader,
  ThemeToggle,
} from '@cbrl/design'
import { Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Sections of the landing page, linked from the header there.
const sectionLinks = [
  { href: '#produto', label: 'Produto' },
  { href: '#metodo', label: 'Método' },
  { href: '#comparativo', label: 'Comparativo' },
  { href: '#historia', label: 'História' },
]

const siteLinks = [
  { href: '/concursos', label: 'Concursos' },
  { href: '/concursos/categorias', label: 'Categorias' },
] as const

const THEME_LABELS = {
  switchToLight: 'Mudar para o tema claro',
  switchToDark: 'Mudar para o tema escuro',
}

/** The site header of every public page, on the DS `SiteHeader`. */
export function Nav() {
  const pathname = usePathname()
  const onLanding = pathname === '/'

  return (
    <SiteHeader
      brand={
        <SiteBrand
          href="/"
          mark={<BrandMark />}
          aria-label="Gabar — página inicial"
          onClick={(event) => {
            if (!onLanding) return
            event.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          gabar
          <Badge tone="warning">Beta</Badge>
        </SiteBrand>
      }
      actions={
        <nav aria-label="Principal" className="flex items-center gap-1">
          {onLanding
            ? sectionLinks.map((link) => (
                <Button key={link.href} asChild variant="ghost" className="max-lg:hidden">
                  <a href={link.href}>{link.label}</a>
                </Button>
              ))
            : siteLinks.map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant="ghost"
                  className="max-sm:hidden"
                  aria-current={pathname === link.href ? 'page' : undefined}
                >
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
          <ThemeToggle labels={THEME_LABELS} />
          {onLanding ? (
            <Button asChild className="max-sm:hidden">
              <Link href="/concursos">Explorar concursos</Link>
            </Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Abrir menu"
                className={onLanding ? 'lg:hidden' : 'sm:hidden'}
              >
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {siteLinks.map((link) => (
                <DropdownMenuItem key={link.href} asChild>
                  <Link href={link.href}>{link.label}</Link>
                </DropdownMenuItem>
              ))}
              {onLanding
                ? sectionLinks.map((link) => (
                    <DropdownMenuItem key={link.href} asChild>
                      <a href={link.href}>{link.label}</a>
                    </DropdownMenuItem>
                  ))
                : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      }
    />
  )
}
