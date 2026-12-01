/** What the waitlist form shows; also the JSON body of `POST /api/waitlist`. */
export type WaitlistState =
  { status: 'idle' } | { status: 'success' } | { status: 'error'; message: string }

const GENERIC_ERROR = 'Algo deu errado. Tente novamente.'

function isWaitlistState(value: unknown): value is WaitlistState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    (value.status === 'success' ||
      (value.status === 'error' && 'message' in value && typeof value.message === 'string'))
  )
}

/**
 * Form action of the waitlist modal (`useActionState`): posts the form, with
 * its Turnstile token, to the route handler that does the sign-up.
 */
export async function submitWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  try {
    const response = await fetch('/api/waitlist', { method: 'POST', body: formData })
    const body: unknown = await response.json()
    return isWaitlistState(body) ? body : { status: 'error', message: GENERIC_ERROR }
  } catch {
    return { status: 'error', message: GENERIC_ERROR }
  }
}
