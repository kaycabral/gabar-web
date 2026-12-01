import { afterEach, describe, expect, it, vi } from 'vitest'
import { submitWaitlist } from './waitlist'

const idle = { status: 'idle' as const }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('submitWaitlist', () => {
  it('posts the form to /api/waitlist and returns its state', async () => {
    const fetch = vi.fn(() => Promise.resolve(Response.json({ status: 'success' })))
    vi.stubGlobal('fetch', fetch)
    const form = new FormData()
    form.append('email', 'a@b.com')
    expect(await submitWaitlist(idle, form)).toEqual({ status: 'success' })
    expect(fetch).toHaveBeenCalledWith('/api/waitlist', { method: 'POST', body: form })
  })

  it('passes an error message through', async () => {
    const state = { status: 'error', message: 'Insira um e-mail válido.' }
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json(state, { status: 400 })))
    expect(await submitWaitlist(idle, new FormData())).toEqual(state)
  })

  it('falls back to a generic error on a network failure or an unexpected body', async () => {
    const generic = { status: 'error', message: 'Algo deu errado. Tente novamente.' }
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
    expect(await submitWaitlist(idle, new FormData())).toEqual(generic)
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ ok: true })))
    expect(await submitWaitlist(idle, new FormData())).toEqual(generic)
  })
})
