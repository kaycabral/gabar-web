import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ShareButton from './ShareButton'

describe('ShareButton', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      value: { href: 'http://localhost/concursos/test-001' },
      writable: true,
    })
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("renders with label 'Compartilhar'", () => {
    render(<ShareButton examName="TRT 2025" />)
    expect(screen.getByRole('button', { name: /compartilhar/i })).toBeInTheDocument()
  })

  it('opens dialog when clicked', () => {
    render(<ShareButton examName="TRT 2025" />)
    fireEvent.click(screen.getByRole('button', { name: /compartilhar/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /copiar link/i })).toBeInTheDocument()
  })

  it('copies the link tagged as copied', async () => {
    render(<ShareButton examName="TRT 2025" />)
    fireEvent.click(screen.getByRole('button', { name: /compartilhar/i }))
    fireEvent.click(screen.getByRole('button', { name: /copiar link/i }))
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        'http://localhost/concursos/test-001?utm_source=copied-link&utm_medium=share',
      )
    })
  })

  it('tags each shared link with the network it goes to', () => {
    window.location.href = 'http://localhost/concursos/test-001?utm_source=google&utm_campaign=old'
    render(<ShareButton examName="TRT 2025" />)
    fireEvent.click(screen.getByRole('button', { name: /compartilhar/i }))
    for (const [name, source] of [
      ['WhatsApp', 'whatsapp'],
      ['Telegram', 'telegram'],
      ['X', 'x'],
      ['Facebook', 'facebook'],
      ['LinkedIn', 'linkedin'],
    ]) {
      const href = screen
        .getByRole('link', { name: `Compartilhar no ${name}` })
        .getAttribute('href')
      expect(decodeURIComponent(href ?? '')).toContain(
        `/concursos/test-001?utm_source=${source}&utm_medium=share`,
      )
    }
  })
})
