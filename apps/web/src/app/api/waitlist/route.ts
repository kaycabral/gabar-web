// Waitlist sign-up. The browser posts the form with its Turnstile token; the
// token is verified here FIRST, and only then the email goes to
// `web.subscribe_waitlist` with the service-role client (the publishable key
// cannot call it). The answer never says whether the email was already on the
// list, so the form cannot be used to find out who signed up.

import { logger } from '@cbrl/log'
import { joinWaitlist } from '@gabar/db'
import { NextResponse } from 'next/server'

import { serviceDb } from '@/lib/service-db'
import { verifyTurnstile } from '@/lib/turnstile'
import type { WaitlistState } from '@/lib/waitlist'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function reply(state: WaitlistState, status: number): NextResponse<WaitlistState> {
  return NextResponse.json(state, { status })
}

export async function POST(request: Request): Promise<NextResponse<WaitlistState>> {
  // Fail closed: without the Turnstile secret the check would be skipped, which
  // is only acceptable in local dev and E2E, never on the production deploy.
  if (!process.env.TURNSTILE_SECRET && process.env.VERCEL_ENV === 'production') {
    logger.error('waitlist: TURNSTILE_SECRET is missing in production')
    return reply({ status: 'error', message: 'Algo deu errado. Tente novamente.' }, 503)
  }

  const form = await request.formData().catch(() => null)
  const token = form?.get('cf-turnstile-response')
  // The widget sends 'skipped' when it does not render (local dev without a
  // site key); verifyTurnstile only lets that through without TURNSTILE_SECRET.
  const verify = await verifyTurnstile(
    typeof token === 'string' && token !== 'skipped' ? token : null,
    request.headers.get('x-real-ip') ?? undefined,
  )
  if (!verify.ok) {
    return reply(
      { status: 'error', message: 'Verificação anti-bot falhou. Recarregue a página.' },
      403,
    )
  }

  const email = form?.get('email')
  if (typeof email !== 'string' || email.length > 254 || !EMAIL_RE.test(email.trim())) {
    return reply({ status: 'error', message: 'Insira um e-mail válido.' }, 400)
  }

  try {
    // LGPD: the row records `consented_at` (affirmative submit with a visible
    // link to /privacidade); `unsubscribed_at` is reserved for opt-out.
    await joinWaitlist(serviceDb(), email.toLowerCase().trim())
    return reply({ status: 'success' }, 200)
  } catch (err) {
    logger.error('waitlist sign-up failed', { err })
    return reply({ status: 'error', message: 'Algo deu errado. Tente novamente.' }, 500)
  }
}
