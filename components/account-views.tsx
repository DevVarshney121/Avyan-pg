import Link from 'next/link'
import { Icon } from './icon'
import { signOut } from '@/app/auth/actions'
import { byKind } from '@/lib/content'
import { str, type Content } from '@/lib/property-data'

export function AccountView({content, preview = false}:{content:Content[];preview?:boolean}) {
  const photo = str(byKind(content,'media').find(x => str(x,'type') === 'photo'),'url')
  const install = content.find(x => x.kind === 'settings' && x.slug === 'property')?.data.install !== false
  const links = [
    ['Profile','Name and contact information','/account/profile','user'],
    ['My requests','Enquiries and visit updates','/account/requests','chat'],
    ...(install ? [['Install app','Add Avyan to your home screen','/install','home']] : []),
    ['About our PG','Photos, rent and common questions','/about','bed'],
    ['Contact us','Phone numbers and directions','/location','pin'],
  ]
  const ordered = [...links].sort((a,b) => a[0] === 'My requests' ? -1 : b[0] === 'My requests' ? 1 : 0)
  return <main className="site-main"><h1>My account</h1><div className="split-layout account-layout">
    <div className="link-cards">{links.map(([title,desc,href,icon],i) => <Link
      key={href} className={title === 'About our PG' ? 'account-about' : ''} style={{'--mobile-order':ordered.findIndex(x => x[0] === title)} as React.CSSProperties}
      href={preview && href.startsWith('/account/') ? '/preview' + href : href}><Icon name={icon}/>
      <div><strong>{title}</strong><small>{desc}</small></div><Icon name="chevron"/></Link>)}</div>
    {photo && <img className="property-picture" src={photo} alt="Room at Avyan Residency"/>}
  </div><form className="account-signout" action={signOut}><button className="pill">Sign out</button></form></main>
}

export type AccountRequest = {id:string;status:string;created_at:string}
export function AccountRequestsView({type,rows,error,preview = false}:{
  type:'enquiry'|'visit';rows:AccountRequest[];error?:boolean;preview?:boolean
}) {
  const base = preview ? '/preview/account/requests' : '/account/requests'
  return <main className="site-main form-page"><h1>My requests</h1>
    <div className="tabs"><Link className={'pill ' + (type === 'enquiry' ? 'primary' : '')} href={base}>Enquiries</Link>
      <Link className={'pill ' + (type === 'visit' ? 'primary' : '')} href={base + '?type=visit'}>Visits</Link></div>
    {error ? <p className="error">Unable to load requests. Please try again.</p> : !rows.length ?
      <div className="empty-requests"><Icon name="chat"/><h2>No requests yet</h2><p className="muted">Your messages and visit updates will appear here.</p></div> :
      <div className="link-cards">{rows.map(r => <div className="soft-card" key={r.id}><strong>{r.status}</strong><p>{new Date(r.created_at).toLocaleDateString('en-IN')}</p></div>)}</div>}
    <div className="contact-actions"><Link className="pill primary" href="/rooms">Browse rooms</Link><Link className="pill" href="/visit">Plan a visit</Link></div>
  </main>
}
