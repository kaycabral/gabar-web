import { describe, expect, it } from 'vitest'
import { toRoute } from './route'

describe('toRoute', () => {
  it('keeps internal paths', () => {
    expect(toRoute('/concursos?banca=FGV')).toBe('/concursos?banca=FGV')
  })

  it('falls back for external or protocol-relative paths', () => {
    expect(toRoute('//evil.com')).toBe('/')
    expect(toRoute('https://evil.com', '/concursos')).toBe('/concursos')
  })
})
