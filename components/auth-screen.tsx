import { Header } from '@/components/header'
import { AuthForm } from '@/components/auth-form'

type Props = React.ComponentProps<typeof AuthForm>
const titles = {
  'sign-in': 'Sign in', 'admin-sign-in': 'Admin sign in', 'create-account': 'Create account',
  'reset-password': 'Reset password', 'update-password': 'Choose a new password', profile: 'Profile',
}

export function AuthScreen(props: Props) {
  return <>
    {props.mode !== 'admin-sign-in' && <Header />}
    <main className={'auth-screen ' + (props.mode === 'admin-sign-in' ? 'admin-login' : '')}>
      <section>
        {props.mode === 'admin-sign-in' && <div className="brand">Avyan Residency<span>ADMIN</span></div>}
        <h1>{titles[props.mode]}</h1>
        <AuthForm {...props} />
      </section>
      <div className="room-image" role="img" aria-label="Room at Avyan Residency" />
    </main>
  </>
}
