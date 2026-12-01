import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CTA } from './CTA'

describe('CTA', () => {
  it('renderiza o título', () => {
    render(<CTA />)
    const h2 = screen.getByRole('heading', { level: 2 })
    expect(h2.textContent).toContain('A vaga é sua.')
    expect(h2.textContent).toContain('até ela.')
  })

  it('leva aos concursos', () => {
    render(<CTA />)
    expect(screen.getByRole('link', { name: /ver concursos/i })).toHaveAttribute(
      'href',
      '/concursos',
    )
  })
})
