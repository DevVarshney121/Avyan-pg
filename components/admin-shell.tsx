'use client'
import { AdminLink as Link, useAdminMode } from './admin-link'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { adminSections } from '@/lib/admin-config'
import { signOut } from '@/app/auth/actions'
import { Icon } from './icon'
import { DemoLink } from './demo-link'

export function AdminShell({ children, currentPath }: { children: React.ReactNode; currentPath?:string }) {
  const mode = useAdminMode(), router = useRouter()
  const actualPath = usePathname(), path = currentPath || actualPath, [menu, setMenu] = useState(false)
  const active = (href: string) => href === '/admin' ? path === href : path === href || path.startsWith(href + '/')
  return <div className="admin-layout">
    <aside className={'admin-sidebar ' + (menu ? 'menu-open' : '')}>
      <Link href="/admin" className="brand" onClick={() => setMenu(false)}>Avyan Residency<span>ADMIN</span></Link>
      <nav aria-label="Admin navigation">{adminSections.map(([label,href,icon]) =>
        <Link key={href} href={href} className={active(href) ? 'active' : ''} onClick={() => setMenu(false)}><Icon name={icon}/>{label}</Link>)}</nav>
      {mode === 'demo' ? <div className="demo-signout"><button className="pill" onClick={() => {
        sessionStorage.removeItem('avyan-demo-role'); router.push('/admin/sign-in')
      }}>Sign out</button></div> : <form action={signOut}><button className="pill">Sign out</button></form>}
    </aside>
    <div className="admin-mobile-header"><Link href="/admin" className="brand">Avyan Residency<span>ADMIN</span></Link>
      <button className="pill" onClick={() => setMenu(!menu)} aria-expanded={menu}>{menu ? 'Close' : 'Menu'}</button></div>
    <main className="admin-main">{mode === 'demo' && <div className="demo-toolbar"><span>Demo workspace · saved in this browser</span>
      <DemoLink href="/demo/site">View demo website →</DemoLink></div>}{children}</main>
    <nav className="admin-bottom" aria-label="Admin quick navigation">
      {[[ 'Home','/admin','home'],['Rooms','/admin/rooms','bed'],['Inbox','/admin/enquiries','chat'],['Visitors','/admin/visitors','chart']].map(([label,href,icon]) =>
        <Link key={href} href={href} className={active(href) ? 'active' : ''}><Icon name={icon}/>{label}</Link>)}
      <button className={menu || !['/admin','/admin/rooms','/admin/enquiries','/admin/visitors'].some(h => active(h)) ? 'active' : ''}
        onClick={() => setMenu(!menu)}><Icon name="dots"/>More</button>
    </nav>
  </div>
}
export function AdminTitle({ title, action, href }: { title: string; action?: string; href?: string }) {
  return <div className="admin-title"><h1>{title}</h1>{action && href && <Link className="pill primary" href={href}>{action}</Link>}</div>
}
