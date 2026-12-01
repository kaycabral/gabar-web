import 'server-only'

import { requireEnv } from '@cbrl/env'
import { supabasePublicConfig } from '@cbrl/supabase'
import type { Database, GabarClient } from '@gabar/db'
import { createClient } from '@supabase/supabase-js'

let service: GabarClient | undefined

/** @remarks
 * Service-role Data API client (secret key `SUPABASE_SECRET_KEY`) for trusted
 * server work that `anon` must not do: today only the waitlist sign-up, after
 * the route verified the Turnstile token. It bypasses RLS and can call
 * `web.subscribe_waitlist`, so it may only be imported from route handlers
 * under `src/app/api/**` (enforced by eslint.config.mjs); pages, components
 * and `'use cache'` reads use the anonymous client of `@/lib/db`.
 */
export function serviceDb(): GabarClient {
  if (service) return service
  const config = supabasePublicConfig()
  if (!config) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required',
    )
  }
  service = createClient<Database, 'web'>(config.url, requireEnv('SUPABASE_SECRET_KEY'), {
    db: { schema: 'web' },
    auth: { autoRefreshToken: false, persistSession: false },
  })
  return service
}
