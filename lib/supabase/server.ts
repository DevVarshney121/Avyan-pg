import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getSupabaseConfig, isSupabaseConfigured } from '@/lib/supabase/config'

export function supabaseConfigured() {
  const { url, key } = getSupabaseConfig()
  return isSupabaseConfigured(url, key)
}

export async function createClient() {
  if (!supabaseConfigured()) throw new Error('Supabase is not configured.')
  const store = await cookies()
  const { url, key } = getSupabaseConfig()
  return createServerClient(
    url!,
    key!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(items) {
          try {
            items.forEach(({ name, value, options }) => store.set(name, value, options))
          } catch {
            // Server components cannot write cookies. The proxy refreshes them.
          }
        },
      },
    },
  )
}
