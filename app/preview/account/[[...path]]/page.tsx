import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { AdminPreview } from '@/components/admin-link'
import { AccountView, AccountRequestsView } from '@/components/account-views'
import { AuthScreen } from '@/components/auth-screen'
import { SiteNavigation } from '@/components/site-navigation'
import { initialContent } from '@/lib/property-data'

export const dynamic = 'force-dynamic'
export default async function AccountPreview({params,searchParams}:{
  params:Promise<{path?:string[]}>; searchParams:Promise<{type?:string}>
}) {
  const host = (await headers()).get('host') || ''
  if (process.env.NODE_ENV !== 'development' || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) notFound()
  const path = (await params).path || [], section = path.join('/')
  const type = (await searchParams).type === 'visit' ? 'visit' : 'enquiry'
  if (!['','profile','requests'].includes(section)) notFound()
  if (section === 'profile') return <AdminPreview><AuthScreen mode="profile" preview/></AdminPreview>
  return <AdminPreview><SiteNavigation signedIn name="Avyan Residency" category="PG & Hostel"/>
    {section === 'requests' ? <AccountRequestsView type={type} rows={[]} preview/> : <AccountView content={initialContent} preview/>}
  </AdminPreview>
}
