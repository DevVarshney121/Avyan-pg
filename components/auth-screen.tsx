import { Header } from '@/components/header'
import { AuthForm } from '@/components/auth-form'
import { SiteNavigation } from '@/components/site-navigation'
import { AdminLink as Link } from './admin-link'

type Props = React.ComponentProps<typeof AuthForm>
const titles = {
  'sign-in': 'Sign in', 'admin-sign-in': 'Admin sign in', 'create-account': 'Create account',
  'reset-password': 'Reset password', 'update-password': 'Choose a new password', profile: 'Profile',
}

export function AuthScreen({preview = false,...props}: Props & {preview?:boolean}) {
  const admin = props.mode === 'admin-sign-in'
  return <>
    {admin ? <div className="admin-login-brand"><Link href="/admin/login" className="brand">Avyan Residency<span>ADMIN</span></Link></div> :
      preview ? <SiteNavigation signedIn name="Avyan Residency" category="PG & Hostel"/> : <Header />}
    <main className={'auth-screen ' + (admin ? 'admin-login' : '') + ' auth-' + props.mode}>
      <section>
        <h1>{titles[props.mode]}</h1>
        <AuthForm {...props} />
      </section>
      <div className="room-image" role="img" aria-label="Room at Avyan Residency" />
    </main>
  </>
}
