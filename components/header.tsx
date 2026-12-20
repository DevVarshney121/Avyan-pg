import Link from 'next/link'

export function Header() {
  return <header className="header">
    <Link href="/" className="brand">Avyan Residency<span>PG &amp; HOSTEL</span></Link>
    <nav aria-label="Main navigation">
      <Link href="/">Home</Link>
      <Link href="/account">My account</Link>
      <Link href="/sign-in" className="button primary">Sign in</Link>
    </nav>
  </header>
}
