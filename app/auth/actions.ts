'use server'

import { redirect } from 'next/navigation'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { requireUser, safeDestination, siteUrl } from '@/lib/auth'
import { getSupabaseConfig } from '@/lib/supabase/config'

export type AuthState = { error?: string; message?: string }
const unavailable = { error: 'Supabase is not configured. Check the project settings.' }
const read = (form: FormData, key: string) => String(form.get(key) ?? '').trim()

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured()) return unavailable
  const email = read(form, 'email')
  const password = String(form.get('password') ?? '')
  if (!email || !password) return { error: 'Enter your email and password.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: 'Sign in failed. Check your credentials and email verification.' }
  redirect(safeDestination(form.get('next')))
}

export async function adminSignIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured()) return unavailable
  const username = read(form, 'username')
  const password = String(form.get('password') ?? '')
  if (username !== 'Admin@551455' || !password) return { error: 'Invalid username or password.' }
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin-551455@avyan-residency.invalid', password,
  })
  if (error || !data.user) return { error: 'Invalid username or password.' }
  const membership = await supabase.from('admin_members').select('user_id').eq('user_id', data.user.id).maybeSingle()
  if (membership.error || !membership.data || !data.user.email_confirmed_at) {
    await supabase.auth.signOut({ scope: 'local' })
    return { error: 'Admin access is unavailable.' }
  }
  redirect('/admin')
}

export async function googleSignIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured()) return unavailable
  const { url, key } = getSupabaseConfig()
  try {
    const response = await fetch(url + '/auth/v1/settings', {
      headers: { apikey: key! }, cache: 'no-store',
    })
    const settings = response.ok ? await response.json() as { external?: { google?: boolean } } : null
    if (!settings?.external?.google) return { error: 'Google sign-in is not available yet. You can still use email sign-in.' }
  } catch {
    return { error: 'Google sign-in is temporarily unavailable. Please try email sign-in.' }
  }
  const supabase = await createClient()
  const next = safeDestination(form.get('next'))
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: siteUrl() + '/auth/callback?next=' + encodeURIComponent(next) },
  })
  if (error || !data.url) return { error: 'Google sign-in is temporarily unavailable. Please try email sign-in.' }
  redirect(data.url)
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured()) return unavailable
  const fullName = read(form, 'fullName')
  const email = read(form, 'email')
  const password = String(form.get('password') ?? '')
  if (!fullName || !email || password.length < 8) {
    return { error: 'Enter your name, email and a password of at least 8 characters.' }
  }
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName }, emailRedirectTo: siteUrl() + '/auth/callback?next=/account' },
  })
  if (error) {
    if (error.status === 429) return { error: 'Email sending limit reached. Please try again later.' }
    if (error.code === 'email_address_not_authorized') return { error: 'Email confirmation is temporarily unavailable. Please contact the property administrator.' }
    return { error: 'Could not create the account. Check your details and try again.' }
  }
  if (data.session) redirect('/account')
  return { message: 'Check your email for a confirmation link to finish creating your account.' }
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured()) return unavailable
  const email = read(form, 'email')
  if (!email) return { error: 'Enter your email address.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: siteUrl() + '/auth/callback?next=/reset-password/update',
  })
  if (error) return { error: 'Unable to send the reset link right now. Please try again.' }
  return { message: 'If an account exists for that email, a reset link has been sent.' }
}

export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const { supabase } = await requireUser('/account')
  const password = String(form.get('password') ?? '')
  if (password.length < 8) return { error: 'Use at least 8 characters.' }
  if (password !== String(form.get('confirmPassword') ?? '')) return { error: 'Passwords do not match.' }
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: 'Unable to update your password. Request a new reset link if needed.' }
  redirect('/account')
}

export async function updateProfile(_: AuthState, form: FormData): Promise<AuthState> {
  const { supabase } = await requireUser('/account/profile')
  const fullName = read(form, 'fullName')
  const phone = read(form, 'phone')
  if (!fullName || fullName.length > 120 || phone.length > 30) return { error: 'Check your name and mobile number.' }
  const { error } = await supabase.auth.updateUser({ data: { full_name: fullName, contact_phone: phone } })
  if (error) return { error: 'Unable to save your profile.' }
  return { message: 'Profile saved.' }
}

export async function signOut() {
  if (supabaseConfigured()) {
    const supabase = await createClient()
    await supabase.auth.signOut({ scope: 'local' })
  }
  redirect('/')
}
