import Link from 'next/link'
import { cookies } from 'next/headers'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'

export async function Header() {
  let signedIn = false
  const store = await cookies()
  if (supabaseConfigured()) {
    if (store.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))) {
      try {
        const supabase = await createClient()
        const { data, error } = await supabase.auth.getUser()
        signedIn = !error && !!data.user
      } catch {
        // Public pages remain available if Auth is temporarily unreachable.
      }
    }
  }
  return <header className="header">
    <Link href="/" className="brand">Avyan Residency<span>PG &amp; HOSTEL</span></Link>
    <nav aria-label="Main navigation">
      <Link href="/">Home</Link>
      <Link href="/#rooms">Rooms &amp; rates</Link>
      <Link href="/#facilities">Facilities</Link>
      {signedIn
        ? <Link href="/account" className="button primary">My account</Link>
        : <Link href="/sign-in" className="button primary">Sign in</Link>}
    </nav>
  </header>
}
