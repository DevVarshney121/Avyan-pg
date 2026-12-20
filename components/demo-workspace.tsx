'use client'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { DemoLink as Link, navigateDemo } from './demo-link'
import { AdminShell, AdminTitle } from './admin-shell'
import { AdminLink, DemoAdminProvider } from './admin-link'
import dynamic from 'next/dynamic'
import { FormFieldEditor } from './form-field-editor'
import { PlanPrices } from './plan-prices'
import { DemoSignIn } from './demo-sign-in'
import { PhotoDeck } from './photo-deck'
import { Icon, facilityIcon } from './icon'
import { editorFields, sectionKinds, sectionLabels } from '@/lib/admin-config'
import { defaultFields, price, slugify, str, type Content, type ContentKind, type FormField } from '@/lib/property-data'
import { demoRole, readDemo, writeDemo, type DemoData } from '@/lib/demo-store'
import { photoPreview } from '@/lib/media-preview'
import { WebsiteHome, WebsiteFooter } from './website-home'
import { Gallery } from './gallery'

const ContentEditor = dynamic(() => import('./content-editor').then(m => m.ContentEditor), {
  loading: () => <p role="status">Loading editor…</p>,
})

const by = (data:DemoData, kind:ContentKind) => data.content.filter(x => x.kind === kind).sort((a,b) => a.position-b.position)
const names:Record<ContentKind,string> = {room:'room',plan:'plan',terms:'plan details',facility:'facility',media:'media',section:'section',form:'form',settings:'property settings',contact:'contact details',faq:'question'}
const pathFor = (section:string,slug:string) => '/admin/' + section + '/' + slug + '/edit'

function Overview({data}:{data:DemoData}) {
  const actions = [['Rooms','Add or edit a room','rooms','bed'],['Rent plans','Monthly & yearly rates','plans','bed'],
    ['Facilities','Update the list','facilities','home'],['Media','Upload photos or videos','media','image'],
    ['Enquiries','Check messages','enquiries','list'],['Website sections','Edit, reorder or hide','sections','home'],
    ['Visit requests','Review dates and confirm visits','visits','list'],['Contact details','Map pin and phone numbers','contact','pin']]
  return <><AdminTitle title="Overview"/><span className="today-label">Today</span>
    <div className="admin-stats">{[['Visitors','—'],['Accounts','—'],['Enquiries',data.requests.filter(r => r.type === 'enquiry').length],
      ['Visit requests',data.requests.filter(r => r.type === 'visit').length]].map(([l,v]) => <div key={l}><strong>{l}</strong><p>{v}</p></div>)}</div>
    <h2 className="desktop-quick-title">Quick actions</h2><h2 className="mobile-quick-title">Manage</h2>
    <div className="mobile-quick-actions">{actions.slice(0,1).concat([actions[3],actions[2]]).map(([l,,s,i]) =>
      <AdminLink key={s} href={'/admin/'+s}><Icon name={i}/>{l}</AdminLink>)}</div>
    <div className="admin-quick-list">{actions.map(([l,d,s,i],n) => <AdminLink key={s} href={'/admin/'+s} className={n<5?'desktop-quick':'mobile-quick'}>
      <Icon name={i}/><strong>{l}</strong><span>{d}</span><Icon name="chevron"/></AdminLink>)}</div></>
}
function List({section,data,filter}:{section:string;data:DemoData;filter?:string}) {
  const kind = sectionKinds[section], all = by(data,kind)
  const rows = filter ? all.filter(x => section === 'media' ? str(x,'type') === filter : str(x,'cycle') === filter) : all
  const add = '/admin/'+section+(section === 'media'?'/upload':'/new')
  if (section === 'plans' && filter) return <><AdminTitle title={filter === 'monthly'?'Monthly rent':'Yearly rent'}/><PlanPrices plans={rows} cycle={filter}/></>
  return <><AdminTitle title={sectionLabels[section]} action={'+ '+(section === 'media'?'Upload':'Add '+names[kind])} href={add}/>
    {section === 'rooms' && by(data,'media')[0] && <img className="mobile-room-photo" src={str(by(data,'media')[0],'url')} alt="Room"/>}
    {section === 'media' ? <>
      <div className="tabs">{['photo','video'].map(t => <AdminLink key={t} className={'pill '+((filter||'photo') === t?'primary':'')} href={'/admin/media'+(t==='video'?'/videos':'')}>{t==='photo'?'Photos':'Videos'} ({all.filter(x => str(x,'type')===t).length})</AdminLink>)}</div>
      <div className="gallery-grid admin-gallery">{rows.map(x => <AdminLink className="admin-media-tile" key={x.slug} href={pathFor(section,x.slug)}>
        <div className="gallery-tile">{str(x,'type')==='video' && !str(x,'poster') ? <video src={str(x,'url')} muted preload="none" playsInline/> :
          <img src={photoPreview(str(x,'type')==='video'?str(x,'poster'):str(x,'url'))} alt="" loading="lazy" decoding="async"/>}
        {str(x,'type')==='video' && <span className="play-mark">▶</span>}</div>
        <span><strong>{str(x,'name')}</strong><b>Edit</b></span></AdminLink>)}</div>
    </> : <>
      {section === 'plans' && <PlanPrices plans={rows}/>}
      <div className={'admin-item-list admin-list-'+section}>{rows.map(x => section === 'rooms' ?
        <AdminLink className="admin-item room-admin-item" key={x.slug} href={pathFor(section,x.slug)}><Icon name="bed"/>
          <div><strong>{str(x,'name')}</strong><small>{price(data.content.find(p => p.kind==='plan' && p.slug===str(x,'plan')))}</small></div>
          <span className="pill primary room-edit-label">Edit room</span></AdminLink> :
        <AdminLink className="admin-row" key={x.slug} href={pathFor(section,x.slug)}>
          {section==='facilities' && <Icon name={facilityIcon(x.slug)}/>}<strong>{str(x,'name')}</strong>
          <span>{section==='plans'?price(x):section==='facilities'?'Edit · '+(x.published?'Visible':'Hidden'):section==='forms'?'Edit fields':'Edit'}</span><Icon name="chevron"/></AdminLink>)}</div>
      {section==='plans' && <AdminLink className="pill" href="/admin/plans/terms">Edit terms</AdminLink>}
      {section==='rooms' && <AdminLink className="pill" href="/admin/media">Room media</AdminLink>}
      {section==='sections' && <AdminLink className="pill" href="/admin/faq">Manage FAQ questions</AdminLink>}
      {section==='forms' && <AdminLink className="pill" href="/admin/enquiries">Submissions</AdminLink>}
    </>}
    <AdminLink className="pill primary mobile-add" href={add}>{section==='media'?'+ Upload photos or videos':'+ Add '+names[kind]}</AdminLink>
  </>
}

function AdminDemo({path,data,setData}:{path:string[];data:DemoData;setData:(d:DemoData)=>void}) {
  const query = useSearchParams()
  const [notice,setNotice] = useState('')
  const [section,slug,third,fourth] = path
  function save(next:DemoData, message='Saved in this browser.') {
    try { writeDemo(next); setData(next); setNotice(message); return true } catch { setNotice('Browser storage is full. Changes were not saved.'); return false }
  }
  function submit(e:FormEvent<HTMLDivElement>) {
    const form = e.target
    if (!(form instanceof HTMLFormElement) || form.getAttribute('method')?.toLowerCase()==='get') return
    e.preventDefault(); e.stopPropagation()
    const f = new FormData(form), next = structuredClone(data)
    const button = (e.nativeEvent as SubmitEvent).submitter
    const action = form.dataset.demoAction
    if (action === 'remove') {
      const kind = String(f.get('kind')), slug = String(f.get('slug'))
      if (['settings','contact','terms'].includes(kind) || kind==='form' && ['enquiry','visit'].includes(slug)) { setNotice('This item is required.'); return }
      if (kind==='room' && by(data,'plan').some(p => str(p,'room')===slug) || kind==='plan' && by(data,'room').some(r => str(r,'plan')===slug)) {
        setNotice('Remove references to this item first.'); return
      }
      next.content = next.content.filter(x => !(x.kind===kind && x.slug===slug))
      if (save(next,'Removed from this browser.')) navigateDemo('/demo/admin/'+String(f.get('section'))); return
    }
    if (f.has('formSlug')) {
      const item = next.content.find(x => x.kind==='form' && x.slug===f.get('formSlug'))
      if (!item) { setNotice('Form not found.'); return }
      const fields = structuredClone((item.data.fields || defaultFields) as FormField[])
      const previous = String(f.get('previous') || ''), key = String(f.get('key') || '')
      if (button?.textContent?.includes('Remove field')) {
        if (['name','phone'].includes(key)) return
        item.data.fields = fields.filter(x => x.key!==key)
      } else {
        if (!/^[a-z][a-z0-9_]{0,39}$/.test(key) || fields.some(x => x.key===key && x.key!==previous) ||
          ['name','phone'].includes(previous) && (!f.get('required') || key!==previous)) { setNotice('Check the field name and requirements.'); return }
        const field = {key,label:String(f.get('label')),type:String(f.get('type')) as FormField['type'],required:f.get('required')==='on'}
        item.data.fields = previous ? fields.map(x => x.key===previous?field:x) : [...fields,field]
      }
      item.version++; if (save(next)) navigateDemo('/demo/admin/forms/'+item.slug+'/edit'); return
    }
    if (f.has('versions')) {
      const versions = JSON.parse(String(f.get('versions'))) as {slug:string}[]
      for (const v of versions) {
        const item = next.content.find(x => x.kind==='plan' && x.slug===v.slug)
        const parts = String(f.get('price-'+v.slug)).replace(/[₹,\s]/g,'').split(/[–—-]/).map(Number)
        if (!item || !parts.length || parts.length>2 || parts.some(n => !Number.isSafeInteger(n) || n<0) || (parts[1]??parts[0])<parts[0]) { setNotice('Check the rent range.'); return }
        item.data.min=parts[0]; item.data.max=parts[1]??parts[0]; item.version++
      }
      save(next); return
    }
    if (f.has('requestId')) {
      const row = next.requests.find(r => r.id===f.get('requestId'))
      if (row) { row.status=String(f.get('status')); row.note=String(f.get('note')||''); save(next) }
      return
    }
    const kind = String(f.get('kind')) as ContentKind, s = String(f.get('section') || '')
    if (!editorFields[kind] || !s) return
    const original = String(f.get('slug') || ''), id = original || slugify(String(f.get('name') || ''))
    if (!id || !original && next.content.some(x => x.kind===kind && x.slug===id)) { setNotice('Choose a unique name.'); return }
    const item = next.content.find(x => x.kind===kind && x.slug===id)
    const values:Content['data'] = {}
    for (const field of editorFields[kind]) {
      const value = String(f.get(field.key) || '').trim()
      if (field.required && !value) { setNotice(field.label+' is required.'); return }
      values[field.key] = field.type==='number'?Number(value):value
    }
    if (kind==='plan' && Number(values.max)<Number(values.min)) { setNotice('Check the rent range.'); return }
    if (kind==='settings') values.install=f.get('install')==='on'
    if (kind==='room' || kind==='section') {
      const media = f.getAll('selectedMedia').map(String); values.media=media
      if (kind==='room') values.cover=media.find(u => /^data:image\//i.test(u) || /\.(jpeg|jpg|png|webp)(\?|$)/i.test(u)) || ''
    }
    if (kind==='form') values.fields = item?.data.fields || defaultFields
    const published = f.get('published')==='published', position=Number(f.get('position')||0)
    if (item) { item.data=values; item.published=published; item.position=position; item.version++ }
    else next.content.push({id,slug:id,kind,data:values,published,position,version:1})
    if (save(next)) navigateDemo('/demo/admin/'+s)
  }
  let body:React.ReactNode
  if (!section) body = <Overview data={data}/>
  else if (['enquiries','visits'].includes(section)) {
    const type = section==='visits'?'visit':'enquiry', rows=data.requests.filter(r => r.type===type)
    body=<><AdminTitle title={type==='visit'?'Visit requests':'Inbox'}/><div className="tabs request-tabs">
      <AdminLink className={'pill '+(type==='enquiry'?'primary':'')} href="/admin/enquiries">Enquiries</AdminLink>
      <AdminLink className={'pill '+(type==='visit'?'primary':'')} href="/admin/visits">Visits</AdminLink></div>
      {rows.length ? <div className="admin-item-list">{rows.map(r => <AdminLink className="admin-row" key={r.id} href={'/admin/requests/'+r.id}><strong>{r.name}</strong><span>{r.phone} · {r.status}</span><Icon name="chevron"/></AdminLink>)}</div> :
        <div className="empty-requests"><h2>{type==='visit'?'No visits scheduled':'No enquiries yet'}</h2><p className="muted">Demo requests appear here.</p></div>}
      <AdminLink className="pill" href="/admin/forms">Manage forms</AdminLink></>
  } else if (section==='requests') {
    const r=data.requests.find(x => x.id===slug)
    body=r ? <><AdminTitle title="Request details"/><div className="request-summary"><div className="soft-card"><strong>Name &amp; phone</strong><p>{r.name} · {r.phone}</p></div>
      {Object.entries(r.answers).filter(([k]) => !['name','phone'].includes(k)).map(([k,v]) => <div key={k} className="soft-card"><strong>{k}</strong><p>{v}</p></div>)}</div>
      <form className="admin-editor"><input type="hidden" name="requestId" value={r.id}/><label>Status<select name="status" defaultValue={r.status}>
        {['new','contacted','confirmed','closed'].map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Private note<textarea name="note" defaultValue={r.note}/></label><button className="pill primary">Save update</button></form></> : <p>Request not found.</p>
  } else if (section==='users' || section==='visitors') body=<><AdminTitle title={section==='users'?'Registered users':'Visitors'}/>
    <div className="empty-users"><p className="muted">Demo activity is stored in this browser.</p>
      {section==='users' && data.profile.email && <div className="admin-row"><strong>{data.profile.name}</strong><span>{data.profile.email}</span></div>}
      {section==='visitors' && <div className="admin-stats"><div><strong>Demo requests</strong><p>{data.requests.length}</p></div></div>}</div>
    <AdminLink className="pill" href={section==='users'?'/admin/visitors':'/admin/users'}>{section==='users'?'Visitors':'Registered users'}</AdminLink></>
  else if (section==='more') body=<><AdminTitle title="Manage website"/>{['sections','forms','facilities','contact','settings','users','media'].map(s =>
    <AdminLink key={s} className="pill" href={'/admin/'+s}>{sectionLabels[s]||s}</AdminLink>)}</>
  else if (section==='remove' && slug && third) body=<><AdminTitle title="Remove item?"/><p className="muted">Remove this item from the demo website?</p>
    <form data-demo-action="remove" className="editor-actions"><input type="hidden" name="kind" value={slug}/><input type="hidden" name="slug" value={third}/>
      <input type="hidden" name="section" value={query.get('section')||'rooms'}/><button className="pill primary">Confirm removal</button>
      <AdminLink className="pill" href={'/admin/'+(query.get('section')||'rooms')}>Cancel</AdminLink></form></>
  else if (section==='forms' && slug && third==='fields') {
    const item=by(data,'form').find(x => x.slug===slug), field=(item?.data.fields as FormField[]|undefined)?.find(f => f.key===fourth)
    body=item ? <><AdminTitle title={field?'Edit field':'Add field'}/><FormFieldEditor slug={slug} field={field}/></> : <p>Form not found.</p>
  } else if (sectionKinds[section]) {
    const kind=section==='plans' && slug==='terms'?'terms':sectionKinds[section]
    const item=!slug ? by(data,kind)[0] : by(data,kind).find(x => x.slug===(slug==='terms'?'charges':slug))
    const filter=section==='media'?(slug==='videos'?'video':'photo'):section==='plans' && ['monthly','yearly'].includes(slug)?slug:undefined
    if (!slug && !['settings','contact'].includes(section) || section==='media' && slug==='videos' || section==='plans' && ['monthly','yearly'].includes(slug))
      body=<List section={section} data={data} filter={filter}/>
    else if (item || ['new','upload'].includes(slug)) {
      const selected=['new','upload'].includes(slug)?undefined:item
      const title=kind==='settings'?'Property settings':kind==='contact'?'Location & contact':(selected?'Edit ':'Add ')+names[kind]
      body=<><AdminTitle title={title}/><ContentEditor key={section+':'+(selected?.slug||'new')+':'+(selected?.version||0)} section={section} kind={kind} item={selected} all={data.content}/></>
    } else body=<p>Item not found.</p>
  } else body=<p>Page not found.</p>
  return <DemoAdminProvider><div onSubmitCapture={submit}><AdminShell currentPath={'/admin'+(path.length?'/'+path.join('/'):'')}>{body}</AdminShell>
    {notice && <div className="preview-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
  </div></DemoAdminProvider>
}

function DemoAccount({path,data,setData}:{path:string[];data:DemoData;setData:(d:DemoData)=>void}) {
  const router=useRouter(), section=path[1], [notice,setNotice]=useState('')
  function update(next:DemoData) {
    try { writeDemo(next); setData(next); setNotice('Saved in this browser.') } catch { setNotice('Browser storage is full.') }
  }
  if (section==='profile') return <main className="site-main form-page"><h1>Profile</h1>
    <form className="property-form" onSubmit={e => {e.preventDefault(); const f=new FormData(e.currentTarget), next=structuredClone(data)
      next.profile={name:String(f.get('name')),email:String(f.get('email'))}; update(next)}}>
      <label>Full name<input name="name" required defaultValue={data.profile.name}/></label>
      <label>Email<input name="email" type="email" defaultValue={data.profile.email}/></label>
      <button className="pill primary">Save changes</button><Link className="text-link" href="/demo/account">Back to account</Link>
      {notice && <p role="status">{notice}</p>}</form></main>
  if (section==='requests') return <main className="site-main form-page"><h1>My requests</h1>
    {data.requests.length ? <div className="link-cards">{data.requests.map(r => <div className="soft-card" key={r.id}>
      <strong>{r.type==='visit'?'Visit request':r.type==='enquiry'?'Enquiry':r.type}</strong><p>{r.status}</p></div>)}</div> :
      <div className="empty-requests"><Icon name="chat"/><h2>No requests yet</h2><p className="muted">Your demo requests appear here.</p></div>}
    <div className="contact-actions"><Link className="pill primary" href="/demo/request/enquiry">Send enquiry</Link>
      <Link className="pill" href="/demo/request/visit">Plan a visit</Link></div></main>
  return <main className="site-main"><h1>My account</h1><div className="split-layout account-layout"><div className="link-cards">
    {[['Profile','Name and contact information','/demo/account/profile','user'],['My requests','Enquiries and visit updates','/demo/account/requests','chat'],
      ['Install app','Add Avyan to your home screen','/install','home'],['About our PG','Photos, rent and common questions','/demo/site/about','bed'],
      ['Contact us','Phone numbers and directions','/demo/site/location','pin']].map(([l,d,h,i]) => <Link key={h} href={h}><Icon name={i}/>
        <div><strong>{l}</strong><small>{d}</small></div><Icon name="chevron"/></Link>)}</div>
    {by(data,'media')[0] && <img className="property-picture" src={str(by(data,'media')[0],'url')} alt="Room at Avyan Residency"/>}</div>
    <button className="pill account-signout" onClick={() => {sessionStorage.removeItem('avyan-demo-role'); router.push('/')}}>Sign out</button></main>
}
function DemoRequestForm({type,data,setData}:{type:string;data:DemoData;setData:(d:DemoData)=>void}) {
  const [notice,setNotice]=useState('')
  const item=by(data,'form').find(x => x.slug===type && x.published)
  if (!item) return <main className="site-main"><h1>Form unavailable</h1></main>
  const fields=(item.data.fields || defaultFields) as FormField[]
  return <main className="site-main form-page"><h1>{str(item,'name')}</h1><p className="muted">Demo requests stay in this browser.</p>
    <form className="property-form" onSubmit={e => {
      e.preventDefault(); const f=new FormData(e.currentTarget), answers:Record<string,string>={}
      fields.forEach(x => {answers[x.key]=String(f.get(x.key)||'')})
      const next=structuredClone(data)
      next.requests.unshift({id:crypto.randomUUID(),type,name:answers.name||'',phone:answers.phone||'',status:'new',note:'',created_at:new Date().toISOString(),answers})
      try {writeDemo(next); setData(next); navigateDemo('/demo/sent')} catch {setNotice('Browser storage is full.')}
    }}>
      {fields.map(f => <label key={f.key}>{f.label}{!f.required && ' (optional)'}
        {f.type==='textarea'?<textarea name={f.key} required={f.required}/>:
          f.type==='plan'?<select name={f.key} required={f.required}><option value="">Choose a plan</option>
            {by(data,'plan').filter(p => p.published).map(p => <option key={p.slug} value={p.slug}>{str(p,'name')} · {str(p,'cycle')}</option>)}</select>:
          <input name={f.key} type={f.type} required={f.required}/>}</label>)}
      <button className="pill primary">Send demo request</button>{notice && <p role="alert">{notice}</p>}
    </form></main>
}
function DemoSite({data,path}:{data:DemoData;path:string[]}) {
  const [, section, slug] = path
  const content=data.content.filter(x => x.published).sort((a,b) => a.position-b.position), photos=content.filter(x => x.kind==='media' && str(x,'type')==='photo')
  const plans=content.filter(x => x.kind==='plan'), rooms=content.filter(x => x.kind==='room')
  const contact=content.find(x => x.kind==='contact'), settings=content.find(x => x.kind==='settings')
  const go=(p='') => '/demo/site'+(p?'/'+p:'')
  const links=[['Home','','home'],['Rooms','rooms','bed'],['Facilities','facilities','list'],['Gallery','gallery','image'],['About','about','list'],['Location','location','pin']]
  let body:React.ReactNode
  if (!section) body=<main className="site-main home-page mobile-home-layout"><section className="home-hero"><div className="home-info">
    <h1 className="desktop-home-title">{str(content.find(x => x.kind==='section' && x.slug==='home-banner'),'name')}</h1>
    <div className="location-line"><Icon name="pin"/><div><h1 className="mobile-home-title">{str(content.find(x => x.kind==='section' && x.slug==='home-banner'),'name')}</h1>
      <p>{str(contact,'address').replace('House 27, G Block, Alpha 2','G Block, House 27')} · 201310</p></div><Link className="pill directions" href={go('location')}>Directions</Link></div>
    <div className="desktop-plans"><div className="plan-rows">{plans.map(p => <Link key={p.slug} href={go('rooms/'+str(p,'room'))}><strong>{str(p,'cycle')==='yearly'?'Yearly '+str(p,'name').toLowerCase():str(p,'name')}</strong><b>{price(p,false)}</b><small>/ {str(p,'cycle')==='yearly'?'year':'month'}</small><Icon name="chevron"/></Link>)}</div>
    <div className="contact-actions"><Link className="pill primary" href="/demo/request/visit">Plan a visit</Link>
      <a className="pill" href={'https://wa.me/91'+str(contact,'phone').replace(/\D/g,'')} target="_blank" rel="noreferrer">WhatsApp</a>
      <Link className="pill" href={go('plans')}>Rent plans</Link></div></div></div>
    <PhotoDeck photos={photos.map(p => str(p,'url'))} galleryHref={go('gallery')}/></section>
    <section className="mobile-plans"><div className="section-title"><h2>Monthly rent</h2><Link href={go('rooms')}>See rooms</Link></div>
      <div className="mobile-plan-cards">{plans.filter(p => str(p,'cycle')==='monthly').map(p => <Link key={p.slug} href={go('rooms/'+str(p,'room'))}>
        <strong>{str(p,'name')} <Icon name="chevron"/></strong><b>{price(p,false)}</b></Link>)}</div>
      {plans.filter(p => str(p,'cycle')==='yearly').map(p => <Link className="year-plan" key={p.slug} href={go('plans')}>
        <strong>Yearly {str(p,'name').toLowerCase()}</strong><b>{price(p,false)} <Icon name="chevron"/></b></Link>)}</section>
    <section className="home-facilities"><div className="section-title"><h2>Facilities</h2><Link href={go('facilities')}>View all</Link></div>
      <div className="facility-grid compact">{content.filter(x => x.kind==='facility').map(x => <div className="facility-item" key={x.slug}>
        <Icon name={facilityIcon(x.slug)}/><span>{str(x,'name')}</span></div>)}</div></section>
    {content.filter(x => x.kind==='section' && !['home-banner','rooms','plans','gallery','facilities','about','location','faq','forms'].includes(x.slug)).map(x =>
      <section className="home-facilities" key={x.slug}><h2>{str(x,'name')}</h2><p>{str(x,'text')}</p></section>)}
    <div className="mobile-home-actions"><div className="contact-actions"><Link className="pill primary" href="/demo/request/visit">Plan a visit</Link>
      <a className="pill" href={'https://wa.me/91'+str(contact,'phone').replace(/\D/g,'')} target="_blank" rel="noreferrer">WhatsApp</a></div>
      <div className="quick-links"><Link href={go('about')}>About us</Link><Link href={go('plans')}>Rent plans</Link><Link href={go('gallery')}>Video tours</Link></div></div></main>
  else if (section==='rooms') {
    const room=rooms.find(r => r.slug===slug)
    const cover=room ? str(room,'cover') : photos[0] && str(photos[0],'url')
    body=room ? <main className="site-main"><div className="room-detail-layout"><div className="room-intro"><h1>{str(room,'name')}</h1>
      <h2 className="accent">{price(plans.find(p => p.slug===str(room,'plan')))}</h2><p>{str(room,'description')}</p></div>
      <div className="room-visual">{cover && <img className="property-picture" src={cover} alt={str(room,'name')}/>}</div>
      <div className="room-links"><div className="link-cards"><Link href={go('facilities')}><strong>Facilities</strong><Icon name="chevron"/></Link>
        <Link href={go('plans')}><strong>Monthly terms & yearly plan</strong><Icon name="chevron"/></Link></div>
        <div className="contact-actions"><Link className="pill primary" href="/demo/request/enquiry">Send enquiry</Link><Link className="pill" href="/demo/request/visit">Plan a visit</Link></div></div></div></main> :
      <main className="site-main"><h1>Rooms &amp; rent</h1><p className="mobile-room-subtitle">{str(contact,'city')} / Monthly plans</p>
        <div className="mobile-room-list">{cover && <div className="picture-link"><img className="property-picture" src={cover} alt="Room at Avyan Residency"/><Link className="pill" href={go('gallery')}>View photos</Link></div>}
          {plans.filter(p => str(p,'cycle')==='monthly').map(p => <div className="mobile-room-row" key={p.slug}><div><strong>{str(p,'name')}</strong>
            <p className="accent">{price(p,false)} <small>/ month</small></p></div><Link className="pill" href={go('rooms/'+str(p,'room'))}>Details</Link></div>)}
          {plans.filter(p => str(p,'cycle')==='yearly').map(p => <Link className="mobile-year-link" key={p.slug} href={go('plans')}><Icon name="bed"/>
            <div><strong>Yearly hostel · {price(p,false)}</strong><small>Compare rent, security and electricity</small></div><Icon name="chevron"/></Link>)}
          <Link className="pill primary" href="/demo/request/enquiry">Enquire about a room</Link></div>
        <div className="split-layout">{cover && <img className="property-picture" src={cover} alt="Room at Avyan Residency"/>}
          <div className="link-cards">{plans.map(p => <Link key={p.slug} href={go('rooms/'+str(p,'room'))}><div>
            <strong>{str(p,'cycle')==='yearly'?'Yearly '+str(p,'name').toLowerCase():str(p,'name')}</strong><small>{price(p)}</small></div><Icon name="chevron"/></Link>)}</div></div></main>
  } else if (section==='plans') body=<main className="site-main"><h1>Rent plans</h1><div className="link-cards">{plans.map(p =>
    <div className="soft-card" key={p.slug}><strong>{str(p,'name')} · {str(p,'cycle')}</strong><p>{price(p)}</p></div>)}</div></main>
  else if (section==='facilities') body=<main className="site-main"><h1>Facilities</h1><div className="facility-grid">{content.filter(x => x.kind==='facility').map(x =>
    <div className="facility-item" key={x.slug}><Icon name={facilityIcon(x.slug)}/>{str(x,'name')}</div>)}</div></main>
  else if (section==='gallery') body=<main className="site-main"><h1>Inside the PG</h1><div className="tabs">
    <Link className={'pill '+(slug!=='videos'?'primary':'')} href={go('gallery')}>Photos</Link>
    <Link className={'pill '+(slug==='videos'?'primary':'')} href={go('gallery/videos')}>Videos</Link></div>
    <Gallery key={(slug==='videos'?'video':'photo')+(path[3]||'')} items={content.filter(x => x.kind==='media' && str(x,'type')===(slug==='videos'?'video':'photo'))}
      video={slug==='videos'} rooms={rooms} initialItem={path[3]}/></main>
  else if (section==='faq') body=<main className="site-main"><h1>Common questions</h1><div className="faq-list">
    {content.filter(x => x.kind==='faq').map(x => <details key={x.slug}><summary>{str(x,'name')}</summary><p>{str(x,'text')}</p></details>)}</div></main>
  else if (section==='forms') body=<main className="site-main"><h1>Forms</h1><div className="link-cards">
    {content.filter(x => x.kind==='form').map(x => <Link key={x.slug} href={'/demo/request/'+x.slug}><strong>{str(x,'name')}</strong><Icon name="chevron"/></Link>)}</div></main>
  else if (section==='about') body=<main className="site-main"><h1>{str(content.find(x => x.kind==='section' && x.slug==='about'),'name','About our PG')}</h1>
    <div className="split-layout">{photos[0] && <img className="property-picture" src={str(photos[0],'url')} alt="Room at Avyan Residency"/>}
      <div><p>{str(content.find(x => x.kind==='section' && x.slug==='about'),'text')}</p>
        <div className="facility-grid">{content.filter(x => x.kind==='facility').map(x => <div className="facility-item" key={x.slug}>
          <Icon name={facilityIcon(x.slug)}/><span>{str(x,'name')}</span></div>)}</div>
        <div className="contact-actions"><Link className="pill primary" href="/demo/request/visit">Plan a visit</Link>
          <a className="pill" href={'https://wa.me/91'+str(contact,'phone').replace(/\D/g,'')} target="_blank" rel="noreferrer">WhatsApp</a>
          <Link className="pill" href={go('plans')}>Rent plans</Link></div></div></div></main>
  else if (section==='location') body=<main className="site-main"><h1>Location & contact</h1><h2>{str(contact,'address')}</h2>
    <p>{str(contact,'city')}</p><a className="pill" href={'tel:'+str(contact,'phone')}>{str(contact,'phone')}</a></main>
  else if (section==='contact') body=<main className="site-main contact-public-page"><h1>Contact Avyan</h1>
    <div className="contact-options"><a className="contact-option" href={'tel:'+str(contact,'phone')}><Icon name="chat"/><strong>Call us</strong><span>{str(contact,'phone')}</span></a>
      <a className="contact-option" href={'https://wa.me/91'+str(contact,'phone').replace(/\D/g,'')} target="_blank" rel="noreferrer"><Icon name="chat"/><strong>WhatsApp</strong></a>
      <Link className="contact-option" href={go('location')}><Icon name="pin"/><strong>Location</strong><span>{str(contact,'city')}</span></Link></div>
    <div className="contact-actions"><Link className="pill primary" href="/demo/request/enquiry">Room enquiry</Link>
      <Link className="pill" href="/demo/request/visit">Plan a visit</Link></div></main>
  else {
    const item=content.find(x => x.kind==='section' && x.slug===(section==='sections'?slug:section))
    body=<main className="site-main"><h1>{section==='about'?'About our PG':str(item,'name',section)}</h1><p>{str(item,'text')}</p></main>
  }
  return <><header className="site-header"><div className="header-inner"><Link className="brand" href={go()}>{str(settings,'name','Avyan Residency')}
    <span>{str(settings,'category','PG & Hostel')}</span></Link><nav className="desktop-nav">{links.map(([l,h]) => <Link key={l} href={go(h)}>{l}</Link>)}</nav>
    <div className="header-actions">{demoRole()==='admin' && <Link className="pill" href="/demo/admin">Back to admin</Link>}
      <Link className="pill" href="/demo/account">My account</Link></div></div></header>
    {!section && <WebsiteHome items={content} base="/demo/site"/>}{body}<WebsiteFooter items={content} base="/demo/site"/>
    <nav className="mobile-nav">{links.filter(([l]) => ['Home','Rooms','Gallery','Location'].includes(l)).map(([l,h,i]) =>
      <Link key={l} href={go(h)}><span><Icon name={i}/></span>{l}</Link>)}<Link href="/demo/account"><span><Icon name="user"/></span>Account</Link></nav></>
}
export function DemoWorkspace({path:initialPath}:{path:string[]}) {
  const pathname=usePathname()
  const path=useMemo(() => pathname?.startsWith('/demo/') ? pathname.slice('/demo/'.length).split('/').filter(Boolean).map(decodeURIComponent) : initialPath, [pathname,initialPath])
  const router=useRouter(), [data,setData]=useState<DemoData|null>(null)
  const [role,setRole]=useState('')
  useEffect(() => {
    setData(readDemo()); setRole(demoRole())
    const refresh=() => setData(readDemo())
    window.addEventListener('storage',refresh)
    return () => window.removeEventListener('storage',refresh)
  }, [])
  useEffect(() => {
    if (!data) return
    if (path[0]==='admin' && role!=='admin') router.replace('/admin/sign-in')
    if (path[0]==='account' && role!=='user') router.replace('/demo/sign-in')
  }, [data,role,path,router])
  if (path[0]==='sign-in') return <DemoSignIn/>
  if (path[0]==='signup') return <DemoSignIn create/>
  if (!data) return <main className="site-main"><p>Loading…</p></main>
  if (path[0]==='admin' && role==='admin') return <AdminDemo path={path.slice(1)} data={data} setData={setData}/>
  if (path[0]==='account' && role==='user') return <DemoAccount path={path} data={data} setData={setData}/>
  if (path[0]==='request') return <DemoRequestForm type={path[1]||'enquiry'} data={data} setData={setData}/>
  if (path[0]==='sent') return <main className="site-main centered-page"><div className="soft-card"><h1>Request sent</h1>
    <p>Saved in this browser for the demo.</p><Link className="pill primary" href="/demo/account/requests">My requests</Link></div></main>
  if (path[0]==='site') return <DemoSite data={data} path={path}/>
  return <main className="site-main"><h1>Avyan demo</h1><Link className="pill" href="/demo/sign-in">User sign in</Link></main>
}
