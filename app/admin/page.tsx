export const dynamic = 'force-dynamic'

import { requireAdmin } from '@/lib/auth'
import { signOut } from '@/app/auth/actions'

export default async function AdminPage() {
  const { user } = await requireAdmin()
  return <div className="admin-shell">
    <aside><div className="brand">Avyan Residency<span>ADMIN</span></div>
      <p className="selected">Overview</p>
      <form action={signOut}><button className="button">Sign out</button></form>
    </aside>
    <main className="content"><h1>Overview</h1><p>Signed in as {user.email}</p>
      <div className="stats">{['Visitors', 'Accounts', 'Enquiries', 'Visit requests'].map(label =>
        <div key={label}><strong>{label}</strong><p>—</p></div>)}</div>
      <h2>Quick actions</h2><p>Admin access is active. Connect your property data to populate this dashboard.</p>
    </main>
  </div>
}
