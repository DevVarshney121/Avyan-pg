import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { AdminPreview, AdminLink } from '@/components/admin-link'
import { AdminShell, AdminTitle } from '@/components/admin-shell'
import { AdminItemList, OverviewView, RemovePage, RequestListView, RequestDetailView, TrafficView, UsersView } from '@/components/admin-pages'
import { ContentEditor } from '@/components/content-editor'
import { FormFieldEditor } from '@/components/form-field-editor'
import { AuthScreen } from '@/components/auth-screen'
import { sectionKinds } from '@/lib/admin-config'
import { initialContent, type FormField, type ContentKind } from '@/lib/property-data'

// The preview contains only the supplied public reference content. Production
// routes and all mutations continue to require a verified admin session.
export const dynamic = 'force-dynamic'
export default async function PreviewPage({params,searchParams}:{
  params:Promise<{path?:string[]}>; searchParams:Promise<{section?:string;period?:string}>
}) {
  const host = (await headers()).get('host') || ''
  if (process.env.NODE_ENV !== 'development' || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) notFound()
  const path = (await params).path || [], [section,slug,third,fourth,fifth] = path
  const query = await searchParams
  if (section === 'login') return <AdminPreview><AuthScreen mode="admin-sign-in"/></AdminPreview>
  let content:React.ReactNode
  if (!section) content = <OverviewView stats={['Visitors','Accounts','Enquiries','Visit requests'].map(x => [x,null])}/>
  else if (section === 'enquiries' || section === 'visits') content = <RequestListView type={section === 'visits' ? 'visit' : 'enquiry'} rows={[]}/>
  else if (section === 'visitors') content = <TrafficView period={['1','7','30'].includes(query.period || '') ? Number(query.period) : 7} sessions={null} views={null} pages={[]}/>
  else if (section === 'users') content = <UsersView data={[]}/>
  else if (section === 'requests') content = <RequestDetailView id=""/>
  else if (section === 'remove' && slug && third) {
    content = <RemovePage kind={slug as ContentKind} slug={third} section={query.section || 'rooms'}/>
  } else if (section === 'forms' && slug && third === 'fields') {
    const form = initialContent.find(x => x.kind === 'form' && x.slug === slug)
    if (!form) notFound()
    const field = (form.data.fields as FormField[] | undefined)?.find(f => f.key === fourth)
    if (fourth !== 'new' && !field || fifth && fifth !== 'edit') notFound()
    content = <><AdminTitle title={field ? 'Edit field' : 'Add field'}/><FormFieldEditor slug={slug} field={field}/></>
  } else if (sectionKinds[section]) {
    const kind = sectionKinds[section]
    if (!slug && !['settings','contact'].includes(section) || section === 'media' && slug === 'videos' ||
      section === 'plans' && ['monthly','yearly'].includes(slug)) {
      content = <AdminItemList section={section} items={initialContent} filter={section === 'media' ? slug === 'videos' ? 'video' : 'photo' : slug}/>
    } else {
      const actualKind = section === 'plans' && slug === 'terms' ? 'terms' : kind
      const item = !slug ? initialContent.find(x => x.kind === kind) :
        slug === 'new' || slug === 'upload' ? undefined :
        initialContent.find(x => x.kind === actualKind && x.slug === (slug === 'terms' ? 'charges' : slug))
      if (slug && !item && !['new','upload'].includes(slug)) notFound()
      const names = {room:'room',plan:'plan',terms:'plan details',facility:'facility',media:'media',section:'section',form:'form',settings:'property settings',contact:'contact details',faq:'question'}
      const title = kind === 'settings' ? 'Property settings' : kind === 'contact' ? 'Location & contact' :
        kind === 'media' && item ? 'Edit ' + String(item.data.type) : (item ? 'Edit ' : 'Add ') + names[actualKind]
      content = <><AdminTitle title={title}/><ContentEditor section={section} kind={actualKind} item={item} all={initialContent}/></>
    }
  } else if (section === 'more') content = <><AdminTitle title="Manage website"/><div className="link-cards">
    {[['Website sections','sections'],['Forms','forms'],['Facilities','facilities'],['Contact','contact'],['Settings','settings'],['Users','users'],['Media','media']].map(([l,h]) =>
      <AdminLink key={h} href={'/admin/' + h}><strong>{l}</strong><span>›</span></AdminLink>)}</div></>
  else notFound()
  return <AdminPreview><AdminShell currentPath={'/admin' + (path.length ? '/' + path.join('/') : '')}>{content}</AdminShell></AdminPreview>
}
