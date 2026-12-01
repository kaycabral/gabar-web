import type { VerifyResult } from '@/lib/turnstile'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const verifyTurnstile = vi.fn<(token: string | null, ip?: string) => Promise<VerifyResult>>()
const joinWaitlist = vi.fn<(db: unknown, email: string) => Promise<void>>()
const service = { name: 'service-db' }

vi.mock('@/lib/turnstile', () => ({
  verifyTurnstile: (token: string | null, ip?: string) => verifyTurnstile(token, ip),
}))
vi.mock('@/lib/service-db', () => ({ serviceDb: () => service }))
vi.mock('@gabar/db', () => ({
  joinWaitlist: (db: unknown, email: string) => joinWaitlist(db, email),
}))
vi.mock('@cbrl/log', () => ({ logger: { error: vi.fn() } }))

const { POST } = await import('./route')

function post(fields: Record<string, string>): Request {
  const body = new FormData()
  for (const [key, value] of Object.entries(fields)) body.append(key, value)
  return new Request('http://localhost/api/waitlist', { method: 'POST', body })
}

beforeEach(() => {
  vi.clearAllMocks()
  verifyTurnstile.mockResolvedValue({ ok: true })
  joinWaitlist.mockResolvedValue(undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('POST /api/waitlist without TURNSTILE_SECRET', () => {
  const ok = { email: 'a@b.com', 'cf-turnstile-response': 'ok' }

  it('fails closed on the production deploy: 503, no check, no RPC', async () => {
    vi.stubEnv('TURNSTILE_SECRET', '')
    vi.stubEnv('VERCEL_ENV', 'production')
    const response = await POST(post(ok))
    expect(response.status).toBe(503)
    expect(verifyTurnstile).not.toHaveBeenCalled()
    expect(joinWaitlist).not.toHaveBeenCalled()
  })

  it('lets local dev and E2E through (the check skips itself)', async () => {
    vi.stubEnv('TURNSTILE_SECRET', '')
    vi.stubEnv('VERCEL_ENV', '')
    const response = await POST(post(ok))
    expect(response.status).toBe(200)
    expect(joinWaitlist).toHaveBeenCalledOnce()
  })
})

describe('POST /api/waitlist', () => {
  it('rejects a failed Turnstile check with 403 and never signs up', async () => {
    verifyTurnstile.mockResolvedValue({ ok: false, reason: 'invalid' })
    const response = await POST(post({ email: 'a@b.com', 'cf-turnstile-response': 'bad' }))
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({
      status: 'error',
      message: 'Verificação anti-bot falhou. Recarregue a página.',
    })
    expect(verifyTurnstile).toHaveBeenCalledWith('bad', undefined)
    expect(joinWaitlist).not.toHaveBeenCalled()
  })

  it('checks Turnstile before even reading a bad email', async () => {
    verifyTurnstile.mockResolvedValue({ ok: false, reason: 'no-token' })
    const response = await POST(post({ email: 'nope' }))
    expect(response.status).toBe(403)
    expect(verifyTurnstile).toHaveBeenCalledWith(null, undefined)
  })

  it.each(['', '@', 'a@', '@@', 'semarroba', `${'a'.repeat(250)}@b.com`])(
    'rejects the invalid email %j with 400',
    async (email) => {
      const response = await POST(post({ email, 'cf-turnstile-response': 'ok' }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({
        status: 'error',
        message: 'Insira um e-mail válido.',
      })
      expect(joinWaitlist).not.toHaveBeenCalled()
    },
  )

  it('signs the normalized email up with the service-role client', async () => {
    const response = await POST(
      post({ email: '  Usuario@Email.COM ', 'cf-turnstile-response': 'ok' }),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ status: 'success' })
    expect(joinWaitlist).toHaveBeenCalledWith(service, 'usuario@email.com')
  })

  it('answers success for an email already on the list (no enumeration)', async () => {
    const first = await POST(post({ email: 'ja@cadastrado.com', 'cf-turnstile-response': 'ok' }))
    const second = await POST(post({ email: 'ja@cadastrado.com', 'cf-turnstile-response': 'ok' }))
    expect(await first.json()).toEqual(await second.json())
  })

  it('treats the widget skip token as no token', async () => {
    await POST(post({ email: 'a@b.com', 'cf-turnstile-response': 'skipped' }))
    expect(verifyTurnstile).toHaveBeenCalledWith(null, undefined)
  })

  it('answers a generic 500 when the database refuses', async () => {
    joinWaitlist.mockRejectedValue(new Error('PT429'))
    const response = await POST(post({ email: 'a@b.com', 'cf-turnstile-response': 'ok' }))
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      status: 'error',
      message: 'Algo deu errado. Tente novamente.',
    })
  })
})
