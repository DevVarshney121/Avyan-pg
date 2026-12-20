import Link from 'next/link'
import { Icon } from './icon'
import { PhotoDeck } from './photo-deck'
import { FacilityGrid, PageHeading, PlanRows, ContactActions, SiteFooter } from './public-ui'
import { getContent, byKind, findContent } from '@/lib/content'
import { str, price, type Content } from '@/lib/property-data'
import { Gallery } from './gallery'
import { RequestForm } from './request-form'
import { WebsiteHome, WebsitePageIntro } from './website-home'
import { RoomExplorer } from './room-explorer'

const photosOf = (items: Content[]) => byKind(items, 'media').filter(x => str(x, 'type') === 'photo')
const videosOf = (items: Content[]) => byKind(items, 'media').filter(x => str(x, 'type') === 'video')
function Picture({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return src ? <img className={'property-picture ' + className} src={src} alt={alt}/> : null
}
function PictureLink({ src, label = 'View gallery', href = '/gallery' }: { src: string; label?: string; href?: string }) {
  return <div className="picture-link"><Picture src={src} alt="Avyan Residency interior"/><Link href={href} className="pill">{label}</Link></div>
}
function SectionTitle({ title, href, label }: { title: string; href: string; label: string }) {
  return <div className="section-title"><h2>{title}</h2><Link href={href}>{label}</Link></div>
}
export async function HomePage() {
  const items = await getContent(), contact = byKind(items, 'contact')[0]
  const plans = byKind(items, 'plan'), photos = photosOf(items).map(x => str(x, 'url'))
  const title = str(findContent(items, 'section', 'home-banner'), 'name', 'Alpha 2, Greater Noida')
  return <><WebsiteHome items={items}/><main className="site-main home-page mobile-home-layout">
    <section className="home-hero">
      <div className="home-info">
        <h1 className="desktop-home-title">{title}</h1>
        <div className="location-line"><Icon name="pin"/><div><h1 className="mobile-home-title">{title}</h1>
          <p>{str(contact, 'address').replace('House 27, G Block, Alpha 2', 'G Block, House 27')} · 201310</p></div>
          <Link className="pill directions" href="/location">Directions</Link></div>
        <div className="desktop-plans"><PlanRows items={plans}/><ContactActions items={items}/></div>
      </div>
      <PhotoDeck photos={photos}/>
    </section>
    <section className="mobile-plans">
      <SectionTitle title="Monthly rent" href="/rooms" label="See rooms"/>
      <div className="mobile-plan-cards">{plans.filter(x => str(x, 'cycle') === 'monthly').map(x =>
        <Link href={'/rooms/' + str(x, 'room')} key={x.slug}><strong>{str(x, 'name')} <Icon name="chevron"/></strong><b>{price(x, false)}</b></Link>)}</div>
      {plans.filter(x => str(x, 'cycle') === 'yearly').map(x => <Link className="year-plan" href="/plans" key={x.slug}>
        <strong>Yearly {str(x, 'name').toLowerCase()}</strong><b>{price(x, false)} <Icon name="chevron"/></b></Link>)}
    </section>
    <section className="home-facilities">
      <SectionTitle title="Facilities" href="/facilities" label="View all"/>
      <FacilityGrid items={byKind(items, 'facility')} compact/>
    </section>
    {byKind(items,'section').filter(x => !['home-banner','rooms','plans','gallery','facilities','about','location','faq','forms'].includes(x.slug)).map(x =>
      <section className="home-facilities" key={x.slug}><h2>{str(x,'name')}</h2><p>{str(x,'text')}</p>
        {(Array.isArray(x.data.media) ? x.data.media as string[] : []).filter(u => /\.(jpeg|jpg|png|webp)(\?|$)/i.test(u)).slice(0,1).map(u =>
          <Picture key={u} src={u} alt={str(x,'name')}/>)}</section>)}
    <div className="mobile-home-actions"><ContactActions items={items}/>
      <div className="quick-links"><Link href="/about">About us</Link><Link href="/plans">Rent plans</Link><Link href="/gallery/videos">Video tours</Link></div>
    </div>
  </main><SiteFooter/></>
}
export async function RoomsPage() {
  const items = await getContent(), photos = photosOf(items)
  const plans = byKind(items, 'plan'), contact = byKind(items,'contact')[0]
  return <main className="site-main rooms-public-page"><WebsitePageIntro label="Accommodation" title="Rooms & rent" description="Explore sharing options and rent details."/>
    <p className="mobile-room-subtitle">{str(contact,'address').includes('Alpha 2') ? 'Alpha 2, Greater Noida' : str(contact,'city')}　/　Monthly plans</p>
    <div className="mobile-room-list">
      <PictureLink src={str(photos[0],'url')} label="View photos"/>
      {plans.filter(p => str(p,'cycle') === 'monthly').map(p => <div className="mobile-room-row" key={p.slug}>
        <div><strong>{str(p,'name')}</strong><p className="accent">{price(p,false)} <small>/ month</small></p></div>
        <Link className="pill" href={'/rooms/' + str(p,'room')}>Details</Link></div>)}
      {plans.filter(p => str(p,'cycle') === 'yearly').map(p => <Link className="mobile-year-link" key={p.slug} href="/plans">
        <Icon name="bed"/><div><strong>Yearly hostel · {price(p,false)}</strong><small>Compare rent, security and electricity</small></div><Icon name="chevron"/>
      </Link>)}
      <Link className="pill primary" href="/enquiry">Enquire about a room</Link>
    </div>
    <RoomExplorer rooms={byKind(items,'room')} plans={plans}/>
    <div className="split-layout"><PictureLink src={str(photos[0], 'url')}/>
      <div><div className="link-cards">{plans.map(x => <Link href={'/rooms/' + str(x, 'room')} key={x.slug}>
        <div><strong>{str(x, 'cycle') === 'yearly' ? 'Yearly ' + str(x, 'name').toLowerCase() : str(x, 'name')}</strong><small>{price(x)}</small></div><Icon name="chevron"/></Link>)}</div>
      <div className="contact-actions"><Link className="pill primary" href="/enquiry">Send enquiry</Link><Link className="pill" href="/visit">Plan a visit</Link></div></div>
    </div><SiteFooter/></main>
}
export async function RoomPage({ slug }: { slug: string }) {
  const items = await getContent(), room = findContent(items, 'room', slug)
  if (!room) return null
  const plan = findContent(items, 'plan', str(room, 'plan')), photos = photosOf(items), contact = byKind(items,'contact')[0]
  const cover = str(room, 'cover'), assigned = Array.isArray(room.data.media) ? room.data.media as string[] : []
  const extra = assigned.length ? assigned.filter(u => u !== cover && /\.(jpeg|jpg|png|webp)(\?|$)/i.test(u)) :
    cover ? photos.map(x => str(x,'url')).filter(u => u !== cover) : []
  const phone = str(contact,'phone').replace(/\D/g,'')
  const requestPhotos = 'https://wa.me/91' + phone + '?text=' + encodeURIComponent('Please share photos or a video of ' + str(room,'name') + '.')
  const other = byKind(items,'room').find(r => r.slug !== slug)
  return <main className="site-main"><div className="room-detail-layout">
    <div className="room-intro"><h1>{str(room,'name')}</h1><h2 className="accent">{price(plan)}</h2><p>{str(room, 'description')}</p></div>
    <div className="room-visual">{cover ? <>
      <PictureLink src={cover} label="Video tours" href="/gallery/videos"/>
      <div className="photo-strip">{extra.slice(0,2).map(url => <Picture key={url} src={url} alt={str(room,'name')}/>)}</div>
    </> : <>
      <div className="room-photo-request"><div className="bed-icons">{Array.from({length:slug === 'triple-sharing' ? 3 : 1},(_,i) => <Icon name="bed" key={i}/>)}</div>
        <h2>{str(room,'description') || str(room,'name')}</h2><p>Ask for current photos and a video tour.</p>
        {phone && <a className="pill primary" href={requestPhotos} target="_blank" rel="noreferrer">Request on WhatsApp</a>}</div>
      {phone && <a className="pill primary mobile-photo-request" href={requestPhotos} target="_blank" rel="noreferrer">Request room photos on WhatsApp</a>}
    </>}</div>
    <div className="room-links">
      {!cover && other && <Link className="compare-room" href={'/rooms/' + other.slug}><Icon name="bed"/><div>
        <strong>Compare {str(other,'name').toLowerCase()}</strong><small>{price(findContent(items,'plan',str(other,'plan')))}</small></div><Icon name="chevron"/></Link>}
      <div className="link-cards"><Link href="/facilities"><div><strong>Facilities</strong><small>Meals, AC, almirah and more</small></div><Icon name="chevron"/></Link>
        <Link href="/plans"><div><strong>Monthly terms &amp; yearly plan</strong><small>Deposit and electricity details</small></div><Icon name="chevron"/></Link></div>
      <div className="contact-actions"><Link className="pill primary" href={'/enquiry?room=' + slug}>Send enquiry</Link><Link className="pill" href={'/visit?room=' + slug}>Plan a visit</Link></div>
    </div>
  </div><SiteFooter/></main>
}
export async function FacilitiesPage() {
  const items = await getContent(), photos = photosOf(items)
  return <main className="site-main"><WebsitePageIntro label="Amenities" title="Facilities" description="Explore the facilities at Avyan Residency."/><div className="facilities-layout">
    <div className="photo-strip">{[photos[5], photos[6]].filter(Boolean).map(x => <Picture key={x.slug} src={str(x, 'url')} alt={str(x, 'name')}/>)}</div>
    <div><FacilityGrid items={byKind(items, 'facility')}/><p className="muted">Room electricity is extra on monthly plans.</p>
      <Link className="pill primary" href="/plans">Compare rent plans</Link></div>
  </div><SiteFooter/></main>
}
export async function PlansPage() {
  const items = await getContent(), terms = byKind(items, 'terms')[0], plans = byKind(items,'plan')
  return <main className="site-main"><WebsitePageIntro label="Accommodation" title="Rent plans" description="Compare monthly and yearly options."/>
    <div className="rent-plan-panels">
      <section><h2>Monthly PG</h2>{plans.filter(p => str(p,'cycle') === 'monthly').map(p => <div className="rent-plan-line" key={p.slug}>
        <span>{str(p,'name')}</span><strong>{price(p,false)}</strong></div>)}
        <div className="rent-terms"><p>Move-in: {str(terms,'moveIn')}</p><p>Room electricity is {str(terms,'electricity').toLowerCase()}.</p><p>{str(terms,'monthly') === 'All included' ? 'All other facilities are included.' : str(terms,'monthly')}</p></div>
      </section>
      <section><h2>Yearly hostel</h2>{plans.filter(p => str(p,'cycle') === 'yearly').map(p => <div className="rent-plan-line" key={p.slug}>
        <span>{str(p,'name')}</span><strong>{price(p,false)}</strong></div>)}
        <div className="rent-terms"><p>{str(terms,'yearly')} included</p></div>
      </section>
    </div>
    <div className="plan-page-actions"><Link className="pill primary" href="/enquiry">Ask about a plan</Link>
      <Link className="pill" href="/rooms">Compare rooms</Link></div><SiteFooter/>
  </main>
}
export async function GalleryPage({ video = false, initialItem }: { video?: boolean; initialItem?: string }) {
  const items = await getContent(), photos = photosOf(items), videos = videosOf(items)
  return <main className="site-main"><div className="title-row"><WebsitePageIntro label="Gallery" title="Inside the PG"/><div className="tabs">
    <Link className={'pill ' + (!video ? 'primary' : '')} href="/gallery">Photos ({photos.length})</Link>
    <Link className={'pill ' + (video ? 'primary' : '')} href="/gallery/videos">Videos ({videos.length})</Link>
  </div></div><Gallery key={(video?'video':'photo')+(initialItem||'')} items={video ? videos : photos} video={video} rooms={byKind(items,'room')} initialItem={initialItem}/><SiteFooter/></main>
}
export async function LocationPage() {
  const items = await getContent(), contact = byKind(items, 'contact')[0], photos = photosOf(items)
  const pin = str(contact, 'pin'), phone = str(contact, 'phone')
  return <main className="site-main"><WebsitePageIntro label="Find us" title="Location & contact"/><div className="split-layout">
    <Picture src={str(photos[7], 'url')} alt="Balcony at Avyan Residency"/>
    <div><h2>{str(contact, 'address')}</h2><p>{str(contact, 'city')}</p>
      <div className="contact-actions"><a className="pill primary" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(pin)} target="_blank" rel="noreferrer">Open in Google Maps</a>
        <a className="pill" href={'https://wa.me/91' + phone} target="_blank" rel="noreferrer">WhatsApp</a></div>
      <div className="link-cards">{[phone, str(contact, 'secondPhone')].filter(Boolean).map(n => <a href={'tel:+91' + n} key={n}>
        <div><strong>+91 {n}</strong><small>Call the PG</small></div><Icon name="chevron"/></a>)}</div>
    </div></div><SiteFooter/></main>
}
export async function AboutPage() {
  const items = await getContent(), section = findContent(items, 'section', 'about'), photos = photosOf(items)
  return <main className="site-main"><WebsitePageIntro label="About us" title={str(section, 'name', 'About our PG')}/><div className="split-layout">
    <Picture src={str(photos[0], 'url')} alt="Room at Avyan Residency"/>
    <div><p>{str(section, 'text')}</p><FacilityGrid items={byKind(items, 'facility')}/><ContactActions items={items}/></div>
  </div><SiteFooter/></main>
}
export async function FaqPage() {
  const items = await getContent()
  return <main className="site-main"><WebsitePageIntro label="Help" title="Common questions"/><div className="faq-list">
    {byKind(items, 'faq').map(x => <details key={x.slug}><summary>{str(x, 'name')}</summary><p>{str(x, 'text')}</p></details>)}
  </div><SiteFooter/></main>
}
export async function ContactPage() {
  const items=await getContent(), contact=byKind(items,'contact')[0], phone=str(contact,'phone').replace(/\D/g,''),
    second=str(contact,'secondPhone').replace(/\D/g,'')
  const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(str(contact,'pin') || str(contact,'address'))
  return <main className="site-main contact-public-page"><WebsitePageIntro label="Get in touch" title="Contact Avyan" description="Ask about rooms, rent or a visit to the PG."/>
    <div className="contact-options">
      {phone && <a className="contact-option" href={'tel:+91'+phone}><Icon name="chat"/><strong>Call us</strong><span>+91 {phone}</span></a>}
      {phone && <a className="contact-option" href={'https://wa.me/91'+phone} target="_blank" rel="noreferrer"><Icon name="chat"/><strong>WhatsApp</strong><span>Message Avyan ↗</span></a>}
      <a className="contact-option" href={maps} target="_blank" rel="noreferrer"><Icon name="pin"/><strong>Directions</strong><span>{str(contact,'city')} ↗</span></a>
    </div>
    <section className="contact-request-panel"><div><h2>Send a request</h2><p>Share your room requirements or choose a preferred visit date.</p></div>
      <div className="contact-actions"><Link className="pill primary" href="/enquiry">Room enquiry</Link><Link className="pill" href="/visit">Plan a visit</Link></div></section>
    <section className="contact-address"><h2>Visit us</h2><p>{str(contact,'address')}<br/>{str(contact,'city')}</p>
      {second && <a className="web-text-link" href={'tel:+91'+second}>Call +91 {second}</a>}
      <Link className="pill" href="/location">Location details</Link></section>
    <section className="contact-address"><h2>Common questions</h2><div className="faq-list">{byKind(items,'faq').slice(0,4).map(x =>
      <details key={x.slug}><summary>{str(x,'name')}</summary><p>{str(x,'text')}</p></details>)}</div></section>
    <SiteFooter/></main>
}
export async function EnquiryPage({ type, room }: { type: 'enquiry' | 'visit'; room?: string }) {
  const items = await getContent(), form = findContent(items, 'form', type)
  return <main className="site-main form-page"><h1>{type === 'visit' ? 'Plan a visit' : 'Room enquiry'}</h1>
    <p className="muted">{type === 'visit' ? 'Request a convenient time to see the PG.' : 'Ask about rent, facilities or available beds.'}</p>
    <RequestForm type={type} fields={form?.data.fields as import('@/lib/property-data').FormField[] | undefined}
      plans={byKind(items, 'plan').map(p => ({ slug: p.slug, name: str(p, 'name') + ' · ' + str(p, 'cycle') }))}
      room={room}/></main>
}
