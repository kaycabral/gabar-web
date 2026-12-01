import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MatchHighlight } from './MatchHighlight'

describe('MatchHighlight', () => {
  it('renderiza o título', () => {
    render(<MatchHighlight />)
    expect(
      screen.getByRole('heading', { level: 2, name: /não sabe em qual concurso apostar/i }),
    ).toBeInTheDocument()
  })

  it('renderiza os match cards com nomes e scores', () => {
    render(<MatchHighlight />)
    expect(screen.getByText('TRT 10ª Região')).toBeInTheDocument()
    expect(screen.getByText('94')).toBeInTheDocument()
    expect(screen.getByText('INSS')).toBeInTheDocument()
    expect(screen.getByText('87')).toBeInTheDocument()
    expect(screen.getByText('Receita Federal')).toBeInTheDocument()
  })

  it('leva aos concursos pelo CTA', () => {
    render(<MatchHighlight />)
    expect(screen.getByRole('link', { name: /explorar concursos/i })).toHaveAttribute(
      'href',
      '/concursos',
    )
  })
})
