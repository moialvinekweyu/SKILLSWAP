import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

function createFallbackClient() {
  // Minimal mock to avoid crashes before env is configured
  // eslint-disable-next-line no-console
  console.warn('Using fallback Supabase client. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local')
  const noop = async (..._args: any[]) => ({ data: null, error: null } as any)
  return {
    auth: {
      async getSession() { return { data: { session: null }, error: null } },
      async getUser() { return { data: { user: null }, error: null } },
      async signInWithOtp(_opts: any) { return { data: null, error: { message: 'Supabase not configured' } } },
      async signOut() { return { data: null, error: null } },
      onAuthStateChange(_cb: any) { return { data: { subscription: { unsubscribe(){} } } } as any },
    },
    from() {
      const chain: any = {
        select: () => chain,
        insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }) }) }),
        upsert: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
        in: () => Promise.resolve({ data: [], error: null }),
        eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }),
      }
      return chain
    },
  } as any
}

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createFallbackClient()
