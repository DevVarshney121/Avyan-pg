export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Header } from '@/components/header'
import { signOut } from '@/app/auth/actions'
import { requireUser } from '@/lib/auth'

export default async function AccountPage() {
  const { user } = await requireUser('/account')
  return <><Header /><main className="content">
    <h1>My account</h1>
    <p>Signed in as {user.email}</p>
    <div className="list">
      <Link href="/account/profile">Profile <span>›</span></Link>
      <Link href="/account/requests">My requests <span>›</span></Link>
    </div>
    <form action={signOut}><button className="button">Sign out</button></form>
  </main></>
}
