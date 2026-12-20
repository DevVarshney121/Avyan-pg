import { NextResponse, type NextRequest } from 'next/server'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { safeDestination, siteUrl } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const next = request.nextUrl.searchParams.get('next')
  if (request.nextUrl.searchParams.has('error')) {
    return NextResponse.redirect(new URL('/sign-in?error=oauth', siteUrl()))
  }
  if (code && supabaseConfigured()) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const destination = next === '/reset-password/update' ? next : safeDestination(next)
      return NextResponse.redirect(new URL(destination, siteUrl()))
    }
  }
  return NextResponse.redirect(new URL('/sign-in?error=invalid-link', siteUrl()))
}
