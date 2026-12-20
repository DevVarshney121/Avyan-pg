import { DemoLink as Link } from './demo-link'
import { Icon, facilityIcon } from './icon'
import { photoPreview } from '@/lib/media-preview'
import { price, str, type Content } from '@/lib/property-data'

const select = (items:Content[], kind:Content['kind']) => items.filter(x => x.published && x.kind === kind).sort((a,b) => a.position-b.position)
const page = (base:string, path = '') => base + (path ? '/' + path : '') || '/'
const request = (base:string, type:'visit'|'enquiry') => base ? '/demo/request/' + type : '/' + type

export function WebsiteHome({items, base = ''}:{items:Content[];base?:string}) {
  const photos=select(items,'media').filter(x => str(x,'type')==='photo')
  const videos=select(items,'media').filter(x => str(x,'type')==='video')
  const mediaPage=(type:'photo'|'video', slug:string) => base ? page(base,'gallery/'+(type==='video'?'videos':'photos')+'/'+slug) :
    (type==='video'?'/gallery/videos':'/gallery')+'?item='+encodeURIComponent(slug)
  const rooms=select(items,'room'), plans=select(items,'plan'), facilities=select(items,'facility')
  const sections=select(items,'section'), faq=select(items,'faq'), contact=select(items,'contact')[0]
  const heading=(slug:string, fallback:string) => str(sections.find(x => x.slug===slug),'name',fallback)
  const description=(slug:string) => str(sections.find(x => x.slug===slug),'text')
  const cover=str(photos[0],'url'), phone=str(contact,'phone').replace(/\D/g,'')
  const pin=str(contact,'pin'), maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pin || str(contact,'address'))
  const nearby = (category:string) => 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(category+' near '+str(contact,'address')+', '+str(contact,'city'))
  return <main className="website-home">
    <section className="web-hero" style={cover ? {backgroundImage:`linear-gradient(90deg,rgba(45,28,20,.94),rgba(64,35,22,.76) 52%,rgba(64,35,22,.35)),url("${cover}")`} : undefined}>
      <div className="web-container web-hero-inner"><div className="web-hero-copy"><span className="web-eyebrow">Avyan Residency · PG & Hostel</span>
        <h1>{heading('home-banner','Alpha 2, Greater Noida')}</h1><p>{str(contact,'address')} · {str(contact,'city')}</p>
        <div className="web-actions"><Link className="pill primary" href={request(base,'visit')}>Plan a visit</Link>
          <Link className="pill web-light-button" href={page(base,'rooms')}>Explore rooms <Icon name="chevron"/></Link></div></div>
        {cover && <div className="web-hero-photo"><img src={cover} alt="Room at Avyan Residency" fetchPriority="high"/></div>}
      </div>
    </section>
    <div className="web-container web-sections">
      <section className="web-section" id="rooms"><div className="web-section-heading"><div><span className="web-eyebrow">Accommodation</span>
        <h2>Choose your room</h2><p>Explore sharing options and monthly rent.</p></div><Link className="web-text-link" href={page(base,'rooms')}>View all rooms <Icon name="chevron"/></Link></div>
        <div className="web-room-grid">{rooms.map(room => {
          const plan=plans.find(p => p.slug===str(room,'plan')), image=str(room,'cover')
          return <article className="web-room-card" key={room.slug}>
            <Link className="web-room-image" href={page(base,'rooms/'+room.slug)}>{image ? <img src={photoPreview(image)} alt={str(room,'name')} loading="lazy" decoding="async"/> :
              <span className="web-room-icon"><Icon name="bed"/></span>}</Link>
            <div className="web-card-body"><h3>{str(room,'name')}</h3><strong className="web-price">{price(plan)}</strong>
              <p>{str(room,'description')}</p><Link className="pill" href={page(base,'rooms/'+room.slug)}>View details <Icon name="chevron"/></Link></div>
          </article>})}</div>
        {plans.some(p => str(p,'cycle')==='yearly') && <Link className="web-inline-link" href={page(base,'plans')}>Yearly plans <Icon name="chevron"/></Link>}
      </section>
      <section className="web-section" id="facilities"><div className="web-section-heading"><div><span className="web-eyebrow">Amenities</span>
        <h2>Facilities at Avyan</h2></div><Link className="web-text-link" href={page(base,'facilities')}>View facilities <Icon name="chevron"/></Link></div>
        <div className="web-facility-grid">{facilities.map(x => <div className="web-facility" key={x.slug}><span><Icon name={facilityIcon(x.slug)}/></span><strong>{str(x,'name')}</strong></div>)}</div>
      </section>
      <section className="web-section web-feature-split" id="about"><div><span className="web-eyebrow">About us</span>
        <h2>{heading('about','About our PG')}</h2><p>{description('about')}</p>
        <Link className="pill" href={page(base,'about')}>Learn more <Icon name="chevron"/></Link></div>
        {cover && <img className="web-feature-image" src={cover} alt="Avyan Residency interior" loading="lazy" decoding="async"/>}
      </section>
      <section className="web-section" id="gallery"><div className="web-section-heading"><div><span className="web-eyebrow">Gallery</span>
        <h2>See the property</h2><p>Photos and video tours of Avyan Residency.</p></div>
        <Link className="web-text-link" href={page(base,'gallery')}>View gallery <Icon name="chevron"/></Link></div>
        <div className="web-gallery-strip">{photos.slice(0,5).map(x => <Link href={mediaPage('photo',x.slug)} key={x.slug}>
          <img src={photoPreview(str(x,'url'))} alt={str(x,'name')} loading="lazy" decoding="async"/></Link>)}</div>
        <Link className="web-text-link" href={page(base,'gallery/videos')}>Watch video tours <Icon name="chevron"/></Link>
      </section>
      {videos.some(x => str(x,'poster')) && <section className="web-section"><div className="web-section-heading"><div><span className="web-eyebrow">Video tours</span>
        <h2>Walk through Avyan</h2></div><Link className="web-text-link" href={page(base,'gallery/videos')}>All videos <Icon name="chevron"/></Link></div>
        <div className="web-video-grid">{videos.filter(x => str(x,'poster')).slice(0,3).map(x => <Link href={mediaPage('video',x.slug)} key={x.slug}>
          <div><img src={str(x,'poster')} alt="" loading="lazy" decoding="async"/><span aria-hidden="true">▶</span></div><strong>{str(x,'name')}</strong></Link>)}</div>
      </section>}
      {facilities.some(x => x.slug==='3-meals-a-day') && <section className="web-section web-feature-split web-dining">
        <div><span className="web-eyebrow">Dining</span><h2>Food &amp; dining</h2><p>{str(facilities.find(x => x.slug==='3-meals-a-day'),'name')}</p>
          <Link className="pill" href={page(base,'facilities')}>Explore facilities <Icon name="chevron"/></Link></div>
        <div className="web-location-card"><Icon name="meal"/><strong>Meal service</strong>
          <Link className="web-text-link" href={request(base,'enquiry')}>Ask about meals <Icon name="chevron"/></Link></div>
      </section>}
      {faq.length>0 && <section className="web-section" id="faq"><div className="web-section-heading"><div><span className="web-eyebrow">Help</span>
        <h2>Frequently asked questions</h2></div><Link className="web-text-link" href={page(base,'faq')}>All questions <Icon name="chevron"/></Link></div>
        <div className="faq-list">{faq.map(x => <details key={x.slug}><summary>{str(x,'name')}</summary><p>{str(x,'text')}</p></details>)}</div></section>}
      <section className="web-section web-feature-split" id="location"><div><span className="web-eyebrow">Find us</span><h2>Location & contact</h2>
        <p>{str(contact,'address')}<br/>{str(contact,'city')}</p><div className="web-actions">
          <a className="pill primary" href={maps} target="_blank" rel="noreferrer">Open Google Maps</a>
          {phone && <a className="pill" href={'tel:+91'+phone}>Call us</a>}</div></div>
        <div className="web-location-card"><Icon name="pin"/><strong>{str(contact,'address')}</strong><span>{str(contact,'city')}</span>
          <Link className="web-text-link" href={page(base,'location')}>Contact details <Icon name="chevron"/></Link></div>
      </section>
      {contact && <section className="web-section"><div className="web-section-heading"><div><span className="web-eyebrow">Around the property</span>
        <h2>Explore nearby</h2><p>Search the area on Google Maps.</p></div></div><div className="web-nearby-grid">
        {[['Colleges','college'],['Metro stations','pin'],['Markets','home']].map(([label,icon]) => <a key={label} href={nearby(label)} target="_blank" rel="noreferrer">
          <Icon name={icon}/><strong>{label}</strong><span>Search on Maps ↗</span></a>)}</div></section>}
      {sections.filter(x => !['home-banner','rooms','plans','gallery','facilities','about','location','faq','forms'].includes(x.slug)).map(x =>
        <section className="web-section" key={x.slug}><h2>{str(x,'name')}</h2><p>{str(x,'text')}</p>
          <Link className="web-text-link" href={page(base,'sections/'+x.slug)}>Read more <Icon name="chevron"/></Link></section>)}
      <section className="web-cta"><div><span className="web-eyebrow">Visit Avyan</span><h2>Ready to see the rooms?</h2><p>Send an enquiry or request a visit.</p></div>
        <div className="web-actions"><Link className="pill web-light-button" href={request(base,'visit')}>Plan a visit</Link>
          {phone && <a className="pill web-light-button" href={'https://wa.me/91'+phone} target="_blank" rel="noreferrer">WhatsApp</a>}</div></section>
    </div>
  </main>
}

export function WebsitePageIntro({label,title,description}:{label:string;title:string;description?:string}) {
  return <div className="website-page-intro"><span className="web-eyebrow">{label}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>
}

export function WebsiteFooter({items,base = ''}:{items:Content[];base?:string}) {
  const settings=select(items,'settings')[0], contact=select(items,'contact')[0], phone=str(contact,'phone').replace(/\D/g,'')
  const extra=select(items,'section').filter(x => !['home-banner','rooms','plans','gallery','facilities','about','location','faq','forms'].includes(x.slug))
  const links=[['Home',''],['Rooms','rooms'],['Rent plans','plans'],['Facilities','facilities'],['Gallery','gallery'],['About','about'],['FAQ','faq'],['Location','location'],['Contact','contact']]
  return <footer className="website-footer"><div className="web-container"><div className="footer-columns">
    <div><Link className="footer-brand" href={page(base)}>{str(settings,'name','Avyan Residency')}</Link>
      <p>{str(settings,'category','PG & Hostel')}</p><p>{str(contact,'address')}<br/>{str(contact,'city')}</p></div>
    <nav aria-label="Footer navigation"><h2>Explore</h2>{links.map(([label,path]) => <Link key={path} href={page(base,path)}>{label}</Link>)}
      {extra.map(x => <Link key={x.slug} href={page(base,'sections/'+x.slug)}>{str(x,'name')}</Link>)}</nav>
    <div><h2>Contact</h2>{phone && <><a href={'tel:+91'+phone}>+91 {phone}</a>
      <a href={'https://wa.me/91'+phone} target="_blank" rel="noreferrer">WhatsApp</a></>}
      <Link href={request(base,'visit')}>Plan a visit</Link><Link href={request(base,'enquiry')}>Send enquiry</Link></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {str(settings,'name','Avyan Residency')}</span>
    <div><Link href="/install">Install app</Link><Link href="/privacy">Privacy policy</Link></div></div></div></footer>
}
