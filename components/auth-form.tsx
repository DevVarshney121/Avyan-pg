'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signIn, signUp, requestReset, updatePassword, updateProfile } from '@/app/auth/actions'

type Mode = 'sign-in' | 'admin-sign-in' | 'create-account' | 'reset-password' | 'update-password' | 'profile'

const actions = {
  'sign-in': signIn, 'admin-sign-in': signIn, 'create-account': signUp,
  'reset-password': requestReset, 'update-password': updatePassword, profile: updateProfile,
}
const labels: Record<Mode, string> = {
  'sign-in': 'Sign in', 'admin-sign-in': 'Sign in', 'create-account': 'Create account',
  'reset-password': 'Send reset link', 'update-password': 'Update password', profile: 'Save changes',
}

export function AuthForm({ mode, next, fullName = '', phone = '', email = '', invalidLink = false }: {
  mode: Mode; next?: string; fullName?: string; phone?: string; email?: string; invalidLink?: boolean
}) {
  const [state, action, pending] = useActionState(actions[mode], {})
  const password = ['sign-in', 'admin-sign-in', 'create-account', 'update-password'].includes(mode)
  return <form action={action} className="auth-form">
    {next && <input type="hidden" name="next" value={next} />}
    {(mode === 'create-account' || mode === 'profile') && <label>Full name
      <input name="fullName" autoComplete="name" required maxLength={120} defaultValue={fullName} />
    </label>}
    {mode === 'profile' && <label>Mobile number
      <input name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={phone} placeholder="+91" />
    </label>}
    {mode !== 'update-password' && <label>Email
      <input name="email" type="email" autoComplete="email" required defaultValue={email} readOnly={mode === 'profile'} />
    </label>}
    {password && <label>Password
      <input name="password" type="password" autoComplete={mode.includes('sign-in') ? 'current-password' : 'new-password'}
        minLength={mode.includes('sign-in') ? undefined : 8} required />
    </label>}
    {mode === 'update-password' && <label>Confirm password
      <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
    </label>}
    {(state.error || invalidLink) && <p className="error" role="alert">{state.error || 'This link is invalid or expired. Please sign in or request a new link.'}</p>}
    {state.message && <p className="notice" role="status">{state.message}</p>}
    <div className="actions">
      <button className="button primary" disabled={pending}>{pending ? 'Please wait…' : labels[mode]}</button>
      {mode === 'sign-in' && <Link className="button" href="/create-account">Create account</Link>}
      {['create-account', 'reset-password'].includes(mode) && <Link className="button" href="/sign-in">Sign in</Link>}
      {mode === 'profile' && <Link className="button" href="/account">Cancel</Link>}
    </div>
    {mode === 'sign-in' && <Link className="text-link" href="/reset-password">Forgot password?</Link>}
  </form>
}
