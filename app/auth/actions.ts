'use server'

import { redirect } from 'next/navigation'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { requireUser, safeDestination, siteUrl } from '@/lib/auth'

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
  if (error) return { error: 'Could not create the account. Check your details and try again.' }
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
