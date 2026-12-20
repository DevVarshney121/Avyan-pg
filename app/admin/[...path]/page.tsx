import { notFound } from 'next/navigation'
import Link from 'next/link'
import { AdminShell, AdminTitle } from '@/components/admin-shell'
import { AdminItemList, EditorPage, RequestList, RequestDetail, VisitorsPage, RemovePage } from '@/components/admin-pages'
import { FormFieldEditor } from '@/components/form-field-editor'
import { AuthScreen } from '@/components/auth-screen'
import { getAdminContent } from '@/lib/admin-data'
import { requireAdmin } from '@/lib/auth'
import { sectionKinds } from '@/lib/admin-config'
import type { ContentKind, FormField } from '@/lib/property-data'
export const dynamic = 'force-dynamic'

export default async function AdminRoute({ params, searchParams }: {
  params:Promise<{path:string[]}>; searchParams:Promise<{section?:string;error?:string;q?:string;status?:string;date?:string;period?:string}>
}) {
  const { path:p } = await params, query = await searchParams
  if (p.length === 1 && p[0] === 'login') return <AuthScreen mode="admin-sign-in"/>
  await requireAdmin()
  const [section, slug, third, fourth, fifth] = p
  let content:React.ReactNode
  if (section === 'enquiries' && p.length === 1) content = <RequestList type="enquiry" query={query}/>
  else if (section === 'visits' && p.length === 1) content = <RequestList type="visit" query={query}/>
  else if (section === 'requests' && p.length === 2 && /^[0-9a-f-]{36}$/i.test(slug)) content = <RequestDetail id={slug}/>
  else if (section === 'visitors' && p.length === 1) content = <VisitorsPage period={query.period}/>
  else if (section === 'users' && p.length === 1) content = <VisitorsPage users search={query.q}/>
  else if (section === 'remove' && p.length === 3) {
    const kind = slug as ContentKind, s = query.section || ''
    if (!Object.values(sectionKinds).includes(kind) && kind !== 'terms') notFound()
    if (!sectionKinds[s]) notFound()
    content = <RemovePage kind={kind} slug={third} section={s}/>
  } else if (section === 'forms' && third === 'fields' && (fourth === 'new' && p.length === 4 || fifth === 'edit' && p.length === 5)) {
    const item = (await getAdminContent()).find(x => x.kind === 'form' && x.slug === slug)
    if (!item) notFound()
    const fields = Array.isArray(item.data.fields) ? item.data.fields as FormField[] : []
    const field = fourth === 'new' ? undefined : fields.find(f => f.key === fourth)
    if (fourth !== 'new' && !field) notFound()
    content = <><AdminTitle title={field ? 'Edit field' : 'Add field'}/><FormFieldEditor slug={slug} field={field}/></>
  } else if (sectionKinds[section]) {
    if (p.length === 1 && (section === 'contact' || section === 'settings')) {
      const items = await getAdminContent(), item = items.find(x => x.kind === sectionKinds[section])
      content = item ? <EditorPage section={section} slug={item.slug}/> : <p>Property settings are unavailable.</p>
    } else if (p.length === 1 || section === 'media' && slug === 'videos' && p.length === 2 ||
      section === 'plans' && ['monthly','yearly'].includes(slug) && p.length === 2) {
      const items = await getAdminContent()
      const filter = section === 'media' ? (slug === 'videos' ? 'video' : 'photo') : slug
      content = <AdminItemList section={section} items={items} filter={filter}/>
    } else if (p.length === 2 && (slug === 'new' || section === 'media' && slug === 'upload')) {
      content = <EditorPage section={section}/>
    } else if (section === 'plans' && slug === 'terms' && p.length === 2) {
      content = <EditorPage section="plans" slug="charges" kindOverride="terms"/>
    } else if (p.length === 3 && third === 'edit') {
      content = <EditorPage section={section} slug={slug}/>
    } else notFound()
  } else if (section === 'more' && p.length === 1) {
    content = <><AdminTitle title="Manage website"/><div className="link-cards">
      {[['Website sections','sections'],['Forms','forms'],['Facilities','facilities'],['Contact','contact'],['Settings','settings'],['Users','users'],['Media','media']].map(([l,h]) =>
        <Link key={h} href={'/admin/' + h}><strong>{l}</strong><span>›</span></Link>)}</div></>
  } else notFound()
  return <AdminShell>{query.error && <p className="error" role="alert">The item could not be removed. Check references and protected settings.</p>}{content}</AdminShell>
}
