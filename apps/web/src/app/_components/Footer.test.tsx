import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Footer } from './Footer'

describe('Footer', () => {
  it('renderiza o texto de copyright', () => {
    render(<Footer />)
    expect(screen.getByText(/© 2026 Gabar/)).toBeInTheDocument()
  })

  it('renderiza como elemento footer', () => {
    render(<Footer />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('renderiza seções do mapa do site', () => {
    render(<Footer />)
    expect(screen.getByText('Concursos')).toBeInTheDocument()
    expect(screen.getByText('Institucional')).toBeInTheDocument()
    expect(screen.getByText('Sobre')).toBeInTheDocument()
  })

  it('renderiza Como funciona como link interno', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Como funciona' })).toHaveAttribute('href', '/#metodo')
  })

  it('renderiza links de concursos para as páginas do site', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Categorias' })).toHaveAttribute(
      'href',
      '/concursos/categorias',
    )
    expect(screen.getByRole('link', { name: 'Todos os concursos' })).toHaveAttribute(
      'href',
      '/concursos',
    )
  })
})
