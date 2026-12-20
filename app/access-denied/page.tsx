import Link from 'next/link'
import { Header } from '@/components/header'

export default function AccessDenied() {
  return <><Header /><main className="content"><h1>Access denied</h1>
    <p>Your account does not have admin access.</p>
    <Link className="button" href="/account">My account</Link>
  </main></>
}
