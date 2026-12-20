'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from './icon'
import { useEffect, useState } from 'react'
import { demoRole } from '@/lib/demo-store'

const links = [
  ['Home', '/', 'home'], ['Rooms', '/rooms', 'bed'], ['Facilities', '/facilities', 'list'],
  ['Gallery', '/gallery', 'image'], ['About', '/about', 'list'], ['Location', '/location', 'pin'],
  ['Plans', '/plans', 'bed'], ['FAQ', '/faq', 'chat'], ['Contact', '/contact', 'chat'],
]
const mobile = [links[0], links[1], links[3], links[5], ['Account', '/account', 'user']]
export function SiteNavigation({ signedIn, name, category, logo }: { signedIn: boolean; name: string; category: string; logo?:string }) {
  const path = usePathname()
  const [demoUser,setDemoUser] = useState(false)
  useEffect(() => { setDemoUser(demoRole() === 'user') }, [path])
  const account = signedIn ? '/account' : '/demo/account'
  const active = (href: string) => href === '/' ? path === '/' : href === '/rooms' && path === '/plans' ||
    path === href || path.startsWith(href + '/')
  return <>
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand">{logo && <img className="brand-logo" src={logo} alt=""/>}{name}<span>{category}</span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => <Link key={href} href={href} className={active(href) ? 'current' : ''}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="pill account-pill" href={account}>Account</Link>
          <Link className="pill header-signin" href={signedIn ? '/account' : demoUser ? '/demo/account' : '/demo/sign-in'}>{signedIn || demoUser ? 'My account' : 'Sign in'}</Link>
          <Link className="pill primary header-visit" href="/visit">Plan a visit</Link>
        </div>
      </div>
    </header>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {mobile.map(([label, href, icon]) => <Link key={href} href={href === '/account' ? account : href} className={active(href) ? 'current' : ''}>
        <span><Icon name={icon}/></span>{label}
      </Link>)}
    </nav>
  </>
}
