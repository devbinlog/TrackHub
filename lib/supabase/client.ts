import { createBrowserClient } from '@supabase/ssr'

// Database generic is omitted intentionally — use `supabase gen types typescript`
// after connecting a Supabase project to restore full type safety.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
