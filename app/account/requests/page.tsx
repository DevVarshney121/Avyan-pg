export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Header } from '@/components/header'
import { requireUser } from '@/lib/auth'

export default async function RequestsPage() {
  await requireUser('/account/requests')
  return <><Header /><main className="content"><h1>My requests</h1>
    <p>Request history will appear here when request storage is connected.</p>
    <Link className="button" href="/account">Back to account</Link>
  </main></>
}
