import { AdminLink as Link } from './admin-link'
import { AdminTitle } from './admin-shell'
import { Icon, facilityIcon } from './icon'
import { ContentEditor, RequestEditor } from './content-editor'
import { getAdminContent, getAdminRequests } from '@/lib/admin-data'
import { requireAdmin } from '@/lib/auth'
import { sectionKinds, sectionLabels } from '@/lib/admin-config'
import { str, price, type Content, type ContentKind } from '@/lib/property-data'
import { getSupabaseConfig, isPublicSupabaseKey } from '@/lib/supabase/config'
import { removeContent } from '@/app/admin/actions'
import { PlanPrices } from './plan-prices'

const day = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0,10)
export async function Overview() {
  const { supabase } = await requireAdmin(), today = day()
  const start = new Date(today + 'T00:00:00+05:30').toISOString()
  const [visits, users, enquiries, requests] = await Promise.all([
    supabase.from('property_visits').select('views').eq('day',today).maybeSingle(),
    supabase.from('property_profiles').select('*',{count:'exact',head:true}).gte('created_at',start),
    supabase.from('property_requests').select('*',{count:'exact',head:true}).eq('type','enquiry').gte('created_at',start),
    supabase.from('property_requests').select('*',{count:'exact',head:true}).eq('type','visit').gte('created_at',start),
  ])
  const stats = [['Visitors',visits.error ? null : visits.data?.views ?? 0],['Accounts',users.count],
    ['Enquiries',enquiries.count],['Visit requests',requests.count]]
  return <OverviewView stats={stats}/>
}
export function OverviewView({ stats }: { stats:(string|number|null)[][] }) {
  return <>
    <AdminTitle title="Overview"/><span className="today-label">Today</span>
    <div className="admin-stats">{stats.map(([label,value]) => <div key={String(label)}><strong>{label}</strong><p>{value ?? '—'}</p></div>)}</div>
    <h2 className="desktop-quick-title">Quick actions</h2><h2 className="mobile-quick-title">Manage</h2>
    <div className="mobile-quick-actions">{[['Rent','/admin/rooms','bed'],['Media','/admin/media','image'],['Facilities','/admin/facilities','home']].map(([l,h,i]) =>
      <Link key={h} href={h}><Icon name={i}/>{l}</Link>)}</div>
    <div className="admin-quick-list">{[
      ['Rooms','Add or edit a room','/admin/rooms','bed'],['Rent plans','Monthly & yearly rates','/admin/plans','bed'],
      ['Facilities','Update the list','/admin/facilities','home'],['Media','Upload photos or videos','/admin/media','image'],
      ['Enquiries','Check messages','/admin/enquiries','list'],['Website sections','Edit, reorder or hide','/admin/sections','home'],
      ['Visit requests','Review dates and confirm visits','/admin/visits','list'],['Contact details','Map pin and phone numbers','/admin/contact','pin'],
    ].map(([label,description,href,icon],i) => <Link key={href} href={href} className={i < 5 ? 'desktop-quick' : 'mobile-quick'}>
      <Icon name={icon}/><strong>{label}</strong><span>{description}</span><Icon name="chevron"/></Link>)}</div>
  </>
}
function labelOf(item: Content) { return str(item,'name') || str(item,'address') || item.slug }
export function AdminItemList({ section, items, filter }: { section:string; items:Content[]; filter?:string }) {
  const kind = sectionKinds[section]
  let rows = items.filter(x => x.kind === kind)
  if (section === 'media' && filter) rows = rows.filter(x => str(x,'type') === filter)
  if (section === 'plans' && filter) rows = rows.filter(x => str(x,'cycle') === filter)
  const singular:Record<string,string> = {rooms:'room',plans:'plan',facilities:'facility',media:'media',sections:'section',forms:'form',faq:'question'}
  const add = singular[section]
  const addHref = '/admin/' + section + (section === 'media' ? '/upload' : '/new')
  const photos = items.filter(x => x.kind === 'media' && str(x,'type') === 'photo')
  const videos = items.filter(x => x.kind === 'media' && str(x,'type') === 'video')
  if (section === 'plans' && filter) return <>
    <AdminTitle title={filter === 'monthly' ? 'Monthly rent' : 'Yearly rent'}/>
    <PlanPrices plans={rows} cycle={filter}/>
  </>
  return <>
    <AdminTitle title={sectionLabels[section]} action={add ? section === 'media' ? '+ Upload' : '+ Add ' + add : undefined} href={add ? addHref : undefined}/>
    {section === 'rooms' && photos[0] && <img className="mobile-room-photo" src={str(photos[0],'url')} alt="Room at Avyan Residency"/>}
    {section === 'media' && <>
      <div className="tabs"><Link className={'pill ' + (filter !== 'video' ? 'primary' : '')} href="/admin/media">Photos ({photos.length})</Link>
        <Link className={'pill ' + (filter === 'video' ? 'primary' : '')} href="/admin/media/videos">Videos ({videos.length})</Link></div>
      <div className="gallery-grid admin-gallery">{rows.map(item => <Link className="gallery-tile" key={item.slug} href={'/admin/media/' + item.slug + '/edit'}>
        {str(item,'type') === 'video' && !str(item,'poster') ? <video src={str(item,'url')} preload="metadata" muted playsInline/> :
          <img src={str(item,'type') === 'video' ? str(item,'poster') : str(item,'url')} alt={labelOf(item)}/>}
        {str(item,'type') === 'video' && <span className="play-mark">▶</span>}</Link>)}</div>
      <Link className="pill primary mobile-add" href={addHref}>+ Upload photos or videos</Link>
    </>}
    {section === 'plans' && <PlanPrices plans={rows}/>}
    {section !== 'media' && <div className={'admin-item-list admin-list-' + section}>{rows.map((item,i) => {
      const plan = items.find(p => p.kind === 'plan' && p.slug === str(item,'plan'))
      const href = '/admin/' + section + '/' + item.slug + '/edit'
      if (section === 'rooms') return <Link className="admin-item room-admin-item" href={href} key={item.id}><Icon name="bed"/>
        <div><strong>{labelOf(item)}</strong><small>{price(plan)}</small></div><span className="pill primary desktop-edit">Edit room</span><Icon name="chevron" className="mobile-edit"/></Link>
      const icon = section === 'facilities' ? facilityIcon(item.slug) : section === 'forms' ? 'chat' : ''
      return <Link className="admin-row" href={href} key={item.id}>
        {icon && <Icon name={icon}/>}<strong>{labelOf(item)}</strong>
        <span>{section === 'plans' ? price(item) : section === 'facilities' ? item.published ? 'Visible' : 'Hidden' :
          section === 'forms' ? 'Edit fields' : 'Edit'}</span>
        <Icon name="chevron"/></Link>
    })}
    {section === 'plans' && !filter && <Link className="admin-row" href="/admin/plans/terms"><strong>Deposit &amp; charges</strong><span>Edit terms</span><Icon name="chevron"/></Link>}
    {section === 'forms' && <Link className="admin-row" href="/admin/enquiries"><strong>Submissions</strong><span>Open inbox</span><Icon name="chevron"/></Link>}
    </div>}
    {!rows.length && <p className="muted">No items yet.</p>}
    {section === 'rooms' && <Link className="pill" href="/admin/media">Room media</Link>}
    {section === 'sections' && <Link className="pill" href="/admin/faq">Manage FAQ questions</Link>}
    {add && section !== 'media' && <Link className="pill primary mobile-add" href={addHref}>+ {section === 'forms' ? 'Create form' : 'Add ' + add}</Link>}
  </>
}
export async function EditorPage({ section, slug, kindOverride }: { section:string; slug?:string; kindOverride?:ContentKind }) {
  const all = await getAdminContent(), kind = kindOverride || sectionKinds[section]
  const item = slug ? all.find(x => x.kind === kind && (x.slug === slug || x.id === slug)) : undefined
  if (slug && !item) return <p>Item not found.</p>
  const config = getSupabaseConfig()
  return <>
    <AdminTitle title={kind === 'settings' ? 'Property settings' : kind === 'contact' ? 'Location & contact' :
      kind === 'media' && item ? 'Edit ' + str(item,'type') :
      (item ? 'Edit ' : 'Add ') + ({room:'room',plan:'plan',terms:'plan details',facility:'facility',
      media:'media',section:'section',form:'form',settings:'property settings',contact:'contact details',faq:'question'}[kind])}/>
    {item?.kind === 'section' && item.slug === 'faq' && <Link className="pill" href="/admin/faq">Manage FAQ questions</Link>}
    <ContentEditor section={section} kind={kind} item={item} all={all}
      config={config.url && config.key && isPublicSupabaseKey(config.key) ? {url:config.url,key:config.key} : undefined}/>
  </>
}
export async function RequestList({ type, query = {} }: { type:'enquiry'|'visit'; query?:{q?:string;status?:string;date?:string} }) {
  const rows = await getAdminRequests(type, query.q, query.status, query.date)
  return <RequestListView type={type} query={query} rows={rows}/>
}
export function RequestListView({type,query = {},rows}:{
  type:'enquiry'|'visit'; query?:{q?:string;status?:string;date?:string};
  rows:{id:string;name:string;phone:string;status:string}[]
}) {
  return <><AdminTitle title={type === 'visit' ? 'Visit requests' : 'Inbox'}/>
    <div className="tabs request-tabs"><Link className={'pill ' + (type === 'enquiry' ? 'primary' : '')} href="/admin/enquiries">Enquiries</Link>
      <Link className={'pill ' + (type === 'visit' ? 'primary' : '')} href="/admin/visits">Visits</Link></div>
    <form className="admin-filters" method="get"><label>Search requests<input name="q" placeholder="Name or phone number" defaultValue={query.q}/></label>
      {type === 'visit' && <label>Visit date<input name="date" type="date" defaultValue={query.date}/></label>}
      <label>Status<select name="status" defaultValue={query.status || ''}><option value="">All statuses</option>
        {['new','contacted','confirmed','closed'].map(s => <option key={s}>{s}</option>)}</select></label>
      <button className="pill">Search</button></form>
    <div className="request-table-heading">Name <span>Phone</span><span>Status</span></div>
    <div className="admin-item-list">{rows.map(r => <Link className="admin-row" href={'/admin/requests/' + r.id} key={r.id}>
      <strong>{r.name}</strong><span>{r.phone} · {r.status}</span><Icon name="chevron"/>
    </Link>)}</div>{!rows.length && <div className="empty-requests"><h2>{type === 'visit' ? 'No visits scheduled' : 'No enquiries yet'}</h2><p className="muted">New requests will appear here.</p></div>}
    <Link className="pill" href="/admin/forms">Manage forms</Link></>
}
export async function RequestDetail({ id }: { id:string }) {
  const { supabase } = await requireAdmin()
  const [{ data:r }, { data:n }] = await Promise.all([
    supabase.from('property_requests').select('*').eq('id',id).maybeSingle(),
    supabase.from('property_request_notes').select('note').eq('request_id',id).maybeSingle(),
  ])
  if (!r) return <p>Request not found.</p>
  return <RequestDetailView id={id} name={r.name} phone={r.phone} answers={r.answers || {}} status={r.status} note={n?.note || ''}/>
}
export function RequestDetailView({id,name = '',phone = '',answers = {},status = 'new',note = ''}:{
  id:string;name?:string;phone?:string;answers?:Record<string,unknown>;status?:string;note?:string
}) {
  return <><AdminTitle title="Request details"/>
    {!id && <p className="muted">Select an enquiry or visit from the inbox.</p>}
    <div className="request-summary">
      <div className="soft-card"><strong>Name &amp; phone</strong><p>{name || '—'} {phone && <a className="text-link" href={'tel:' + phone}>{phone}</a>}</p></div>
      <div className="soft-card"><strong>Room plan &amp; requested date</strong><p>{[answers.plan,answers.date].filter(Boolean).map(String).join(' · ') || '—'}</p></div>
      <div className="soft-card"><strong>Message</strong><p>{String(answers.message || '—')}</p></div>
      {Object.entries(answers).filter(([key,value]) => !['name','phone','plan','date','message'].includes(key) && value != null && value !== '').map(([key,value]) =>
        <div className="soft-card" key={key}><strong>{key.replace(/_/g,' ')}</strong><p>{String(value)}</p></div>)}
    </div>
    <RequestEditor id={id} status={status} note={note}/></>
}
export async function VisitorsPage({ users = false, period = '7', search = '' }: { users?:boolean; period?:string; search?:string }) {
  const { supabase } = await requireAdmin()
  if (users) {
    let query = supabase.from('property_profiles').select('name,email,created_at').order('created_at',{ascending:false}).limit(100)
    const safe = search.replace(/[^a-zA-Z0-9@. _+-]/g,'').slice(0,80)
    if (safe) query = query.or('name.ilike.%' + safe + '%,email.ilike.%' + safe + '%')
    const { data, error } = await query
    return <UsersView data={data || []} error={!!error} search={search}/>
  }
  const days = ['1','7','30'].includes(period) ? Number(period) : 7
  const since = new Date(Date.now() + 330 * 60000 - (days - 1) * 86400000).toISOString().slice(0,10)
  const [visits, pages, usersCount, enquiries] = await Promise.all([
    supabase.from('property_visits').select('views').gte('day',since),
    supabase.from('property_page_views').select('page,views').gte('day',since),
    supabase.from('property_profiles').select('*',{count:'exact',head:true}).gte('created_at',since + 'T00:00:00+05:30'),
    supabase.from('property_requests').select('*',{count:'exact',head:true}).eq('type','enquiry').gte('created_at',since + 'T00:00:00+05:30'),
  ])
  const sessions = visits.error ? null : visits.data?.reduce((sum,r) => sum + Number(r.views),0) ?? 0
  const views = pages.error ? null : pages.data?.reduce((sum,r) => sum + Number(r.views),0) ?? 0
  return <TrafficView period={days} sessions={sessions} views={views} users={usersCount.count} enquiries={enquiries.count}
    pages={pages.error ? [] : pages.data || []}/>
}
export function UsersView({data,error = false,search = ''}:{
  data:{name:string|null;email:string|null;created_at:string}[];error?:boolean;search?:string
}) {
    return <><AdminTitle title="Registered users"/><form className="admin-filters" method="get"><label>Search accounts
      <input name="q" defaultValue={search} placeholder="Name or email"/></label><button className="pill">Search</button></form>
      <h2>Accounts</h2>{error && <p className="error">Unable to load accounts.</p>}
      {!error && !data?.length && <div className="empty-users"><p className="muted">No registered users to display.<br/>Only signed-up users appear in this list.</p></div>}
      {data?.map((r,i) => <div className="admin-row" key={i}><strong>{r.name || r.email}</strong><span>{r.email}</span><span>{new Date(r.created_at).toLocaleDateString('en-IN')}</span></div>)}
      <Link className="pill" href="/admin/visitors">View traffic</Link></>
}
export function TrafficView({period:days,sessions,views,users = null,enquiries = null,pages}:{
  period:number;sessions:number|null;views:number|null;users?:number|null;enquiries?:number|null;pages:{page:string;views:number}[]
}) {
  return <><AdminTitle title="Visitors"/><div className="tabs request-tabs">{[['1','Today'],['7','7 days'],['30','30 days']].map(([v,l]) =>
    <Link key={v} className={'pill ' + (Number(v) === days ? 'primary' : '')} href={'/admin/visitors?period=' + v}>{l}</Link>)}</div>
    <div className="admin-stats"><div><strong>Unique visitors</strong><p>{sessions ?? '—'}</p></div>
      <div><strong>Page views</strong><p>{views ?? '—'}</p></div><div><strong>Registered users</strong><p>{users ?? '—'}</p></div>
      <div><strong>Enquiries</strong><p>{enquiries ?? '—'}</p></div></div>
    <h2>Most viewed pages</h2>{['Home','Rooms','Gallery','Location','Facilities','About','Plans','FAQ','Forms'].map(page =>
      <div className="admin-row" key={page}><span>{page}</span><span>{views === null ? '—' : pages.filter(r => r.page === page).reduce((sum,r) => sum + Number(r.views),0)}</span></div>)}
    <Link className="pill" href="/admin/users">Registered users</Link></>
}
export function RemovePage({ kind, slug, section }: { kind:ContentKind; slug:string; section:string }) {
  return <><AdminTitle title="Remove item?"/><div className="remove-confirm"><p className="muted">This will remove the selected item from the website. Check your selection before continuing.</p>
    <form action={removeContent} className="editor-actions"><input type="hidden" name="kind" value={kind}/>
      <input type="hidden" name="slug" value={slug}/><input type="hidden" name="section" value={section}/>
      <button className="pill primary">Confirm removal</button><Link className="pill" href={'/admin/' + section}>Cancel</Link></form>
  </div></>
}
