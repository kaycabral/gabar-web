import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Hero } from './Hero'

const stats = { totalExams: 1600, activeExams: 354 }

describe('Hero', () => {
  it('renderiza o título principal', () => {
    render(<Hero stats={stats} />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.textContent).toContain('Passar')
    expect(h1.textContent).toContain('método')
  })

  it('renderiza o lede', () => {
    render(<Hero stats={stats} />)
    expect(screen.getByText(/aprovação deixou de ser questão de esforço/i)).toBeInTheDocument()
  })

  it('leva aos concursos pelo CTA', () => {
    render(<Hero stats={stats} />)
    expect(screen.getByRole('link', { name: /explorar concursos/i })).toHaveAttribute(
      'href',
      '/concursos',
    )
  })

  it('renderiza os 4 stats do rodapé', () => {
    render(<Hero stats={stats} />)
    expect(screen.getByText('1.600')).toBeInTheDocument()
    expect(screen.getByText('354')).toBeInTheDocument()
    expect(screen.getByText('94%')).toBeInTheDocument()
    expect(screen.getByText('4,2h')).toBeInTheDocument()
  })
})
