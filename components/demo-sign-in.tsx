'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { readDemo, writeDemo } from '@/lib/demo-store'

export function DemoSignIn({role = 'user', create = false}:{role?:'user'|'admin';create?:boolean}) {
  const router = useRouter(), admin = role === 'admin'
  return <main className={'auth-screen ' + (admin ? 'admin-login' : '')}>
    <section><h1>{admin ? 'Admin sign in' : create ? 'Create account' : 'Sign in'}</h1>
      <p className="muted">Demo mode. Enter any {admin ? 'username' : 'email'} and password to continue. Nothing is sent to a server.</p>
      <form className="auth-form" onSubmit={e => {
        e.preventDefault()
        if (!admin) {
          const f=new FormData(e.currentTarget), data=readDemo()
          data.profile={name:String(f.get('name') || data.profile.name),email:String(f.get('email') || '')}
          writeDemo(data)
        }
        sessionStorage.setItem('avyan-demo-role',role)
        router.push(admin ? '/demo/admin' : '/demo/account')
      }}>
        {create && <label>Full name<input name="name" required autoComplete="off"/></label>}
        <label>{admin ? 'Username' : 'Email'}<input name={admin ? 'username' : 'email'} required type={admin ? 'text' : 'email'} defaultValue={admin ? 'Admin@551455' : ''} autoComplete="off"/></label>
        <label>Password<input required type="password" autoComplete="off"/></label>
        <button className="button primary">Enter demo {admin ? 'admin' : 'account'}</button>
      </form>
      {!admin && <Link className="text-link" href={create ? '/demo/sign-in' : '/demo/signup'}>{create ? 'Sign in' : 'Create account'}</Link>}
      {!admin && !create && <button className="button google-button" onClick={() => {
        sessionStorage.setItem('avyan-demo-role','user'); router.push('/demo/account')
      }}>Continue with Google (demo)</button>}
      <Link className="text-link" href="/">Back to website</Link>
    </section>
  </main>
}
