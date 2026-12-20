import Link from 'next/link'
import { Icon, facilityIcon } from './icon'
import { byKind, getContent } from '@/lib/content'
import { str, price, type Content } from '@/lib/property-data'

export function PageHeading({ title, subtitle, back = '/' }: { title: string; subtitle?: string; back?: string }) {
  return <div className="page-heading">
    <Link className="back-link" href={back}><Icon name="back" /> Back</Link>
    <h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}
  </div>
}
export function FacilityGrid({ items, compact = false }: { items: Content[]; compact?: boolean }) {
  return <div className={'facility-grid ' + (compact ? 'compact' : '')}>
    {items.map(x => <div className="facility-item" key={x.slug}>
      <Icon name={facilityIcon(x.slug)} /><span>{str(x, 'name')}</span>
    </div>)}
  </div>
}
export function PlanRows({ items }: { items: Content[] }) {
  return <div className="plan-rows">{items.map(x => <Link href={'/rooms/' + str(x, 'room')} key={x.slug}>
    <strong>{str(x, 'cycle') === 'yearly' ? 'Yearly ' + str(x, 'name').toLowerCase() : str(x, 'name')}</strong>
    <b>{price(x, false)}</b><small>/ {str(x, 'cycle') === 'yearly' ? 'year' : 'month'}</small><Icon name="chevron" />
  </Link>)}</div>
}
export function ContactActions({ items }: { items: Content[] }) {
  const contact = byKind(items, 'contact')[0]
  const phone = str(contact, 'phone').replace(/\D/g, '')
  return <div className="contact-actions">
    <Link className="pill primary" href="/visit">Plan a visit</Link>
    {phone && <a className="pill" href={'https://wa.me/91' + phone} target="_blank" rel="noreferrer">WhatsApp</a>}
    <Link className="pill" href="/plans">Rent plans</Link>
  </div>
}
export async function SiteFooter() {
  const builtIn = new Set(['home-banner','rooms','plans','gallery','facilities','about','location','faq','forms'])
  const sections = byKind(await getContent(), 'section').filter(x => !builtIn.has(x.slug))
  return <footer className="site-footer"><Link href="/about">About us</Link><Link href="/faq">FAQ</Link>
    {sections.map(x => <Link key={x.slug} href={'/sections/' + x.slug}>{str(x,'name')}</Link>)}
    <Link href="/install">Install app</Link><Link href="/privacy">Privacy policy</Link></footer>
}
