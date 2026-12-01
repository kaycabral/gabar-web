import { toError, type GabarClient } from '../client'

/**
 * Sign an email up to the waitlist through `web.subscribe_waitlist`, the only
 * write the site can do. The function validates and normalizes the email,
 * ignores one already on the list (without saying so) and caps sign-ups per
 * minute; any refusal is thrown.
 */
export async function joinWaitlist(db: GabarClient, email: string): Promise<void> {
  const { error } = await db.rpc('subscribe_waitlist', { email })
  if (error) throw toError(error)
}
