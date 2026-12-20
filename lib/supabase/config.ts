// Keep malformed or placeholder configuration from crashing the request proxy.
export function getSupabaseConfig() {
  return {
    url: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  }
}

export function isSupabaseConfigured(url: string | undefined, key: string | undefined) {
  if (!url || !key) return false
  if (/your[_-]|placeholder|yourkey/i.test(url + ' ' + key)) return false
  try {
    const parsed = new URL(url)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)
    return (parsed.protocol === 'https:' || (local && parsed.protocol === 'http:'))
      && parsed.pathname === '/' && !parsed.search && !parsed.hash
      && !parsed.username && !parsed.password
  } catch {
    return false
  }
}
