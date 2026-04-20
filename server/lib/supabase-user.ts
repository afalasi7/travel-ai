import { createClient } from '@supabase/supabase-js'

export function createUserSupabaseClient(accessToken: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      accessToken: async () => accessToken,
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
