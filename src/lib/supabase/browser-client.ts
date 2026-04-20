import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY

function createTestSupabaseClient() {
  return {
    auth: {
      async getSession() {
        return { data: { session: null }, error: null }
      },
      onAuthStateChange() {
        return {
          data: {
            subscription: {
              unsubscribe() {},
            },
          },
        }
      },
      async signInWithPassword() {
        return { data: { user: null, session: null }, error: null }
      },
      async signUp() {
        return { data: { user: null, session: null }, error: null }
      },
      async resetPasswordForEmail() {
        return { data: {}, error: null }
      },
    },
  }
}

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : createTestSupabaseClient()
