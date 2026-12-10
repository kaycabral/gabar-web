import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Nav } from './Nav'

const pathname = vi.hoisted(() => ({ current: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => pathname.current,
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    onClick,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} onClick={onClick} {...props}>
      {children}
    </a>
  ),
}))

describe('Nav', () => {
  beforeEach(() => {
    pathname.current = '/'
  })

  it('renderiza a marca e a etiqueta beta', () => {
    render(<Nav />)
    expect(screen.getByText('gabar')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })

  it('marca aponta para a raiz', () => {
    render(<Nav />)
    expect(screen.getByRole('link', { name: /página inicial/i })).toHaveAttribute('href', '/')
  })

  it('na landing, renderiza os links de seção', () => {
    render(<Nav />)
    expect(screen.getByRole('link', { name: 'Produto' })).toHaveAttribute('href', '#produto')
    expect(screen.getByRole('link', { name: 'Método' })).toHaveAttribute('href', '#metodo')
    expect(screen.getByRole('link', { name: 'Comparativo' })).toHaveAttribute(
      'href',
      '#comparativo',
    )
    expect(screen.getByRole('link', { name: 'História' })).toHaveAttribute('href', '#historia')
  })

  it('na landing, o CTA leva para /concursos', () => {
    render(<Nav />)
    expect(screen.getByRole('link', { name: 'Explorar concursos' })).toHaveAttribute(
      'href',
      '/concursos',
    )
  })

  it('fora da landing, mostra Concursos e Categorias no lugar das seções', () => {
    pathname.current = '/concursos'
    render(<Nav />)
    expect(screen.queryByRole('link', { name: 'Produto' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Concursos' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Categorias' })).toHaveAttribute(
      'href',
      '/concursos/categorias',
    )
  })

  it('tem o menu de navegação para telas pequenas', () => {
    render(<Nav />)
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeInTheDocument()
  })
})
