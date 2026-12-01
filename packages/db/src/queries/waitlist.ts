import { toError, type GabarClient } from '../client'

/**
 * Sign an email up to the waitlist through `web.subscribe_waitlist`, the only
 * write the site does. Only the service-role client can call it (the route
 * handler, after verifying Turnstile); `anon` gets 42501. The function validates and normalizes the email,
 * ignores one already on the list (without saying so) and caps sign-ups per
 * minute; any refusal is thrown.
 */
export async function joinWaitlist(db: GabarClient, email: string): Promise<void> {
  const { error } = await db.rpc('subscribe_waitlist', { email })
  if (error) throw toError(error)
}
