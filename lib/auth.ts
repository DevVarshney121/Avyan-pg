import { redirect } from 'next/navigation'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'

export async function requireUser(destination: '/account' | '/account/profile' | '/account/requests' | '/admin') {
  const login = destination === '/admin' ? '/admin/sign-in' : '/sign-in'
  if (!supabaseConfigured()) redirect(login + '?next=' + encodeURIComponent(destination))
  const supabase = await createClient()
  // getUser validates the session with the Auth server.
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect(login + '?next=' + encodeURIComponent(destination))
  return { supabase, user }
}

export async function requireAdmin() {
  const { supabase, user } = await requireUser('/admin')
  const { data, error } = await supabase.from('admin_members')
    .select('user_id').eq('user_id', user.id).maybeSingle()
  if (error || !data || !user.email_confirmed_at) redirect('/access-denied')
  return { supabase, user }
}

export function safeDestination(value: unknown, fallback = '/account') {
  const allowed = ['/account', '/account/profile', '/account/requests', '/admin']
  return typeof value === 'string' && allowed.includes(value) ? value : fallback
}

export function siteUrl() {
  const value = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL
  if (!value) {
    if (process.env.NODE_ENV === 'production') throw new Error('Set SITE_URL.')
    return 'http://localhost:3000'
  }
  return new URL(value).origin
}
