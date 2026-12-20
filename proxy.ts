import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfig, isSupabaseConfigured } from './lib/supabase/config'

export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseConfig()
  if (!isSupabaseConfigured(url, key) || !url || !key) {
    return NextResponse.next()
  }
  // Anonymous browsing has no session to refresh. Protected routes still
  // validate authentication independently on the server.
  if (!request.cookies.getAll().some(({name}) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))) return NextResponse.next()
  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        items.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value))
      },
    },
  })
  try {
    await supabase.auth.getClaims()
  } catch {
    // Browsing public pages must remain available if Auth is unreachable.
    // Protected routes independently validate the user on the server.
  }
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|demo(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|webp|mp4)$).*)'],
}
