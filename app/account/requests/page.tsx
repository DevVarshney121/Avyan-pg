import { Header } from '@/components/header'
import { AccountRequestsView } from '@/components/account-views'
import { requireUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export default async function RequestsPage({ searchParams }: { searchParams:Promise<{type?:string}> }) {
  const { supabase, user } = await requireUser('/account/requests')
  const type = (await searchParams).type === 'visit' ? 'visit' : 'enquiry'
  const { data, error } = await supabase.from('property_requests').select('id,status,created_at')
    .eq('user_id',user.id).eq('type',type).order('created_at',{ascending:false})
  return <><Header/><AccountRequestsView type={type} rows={data || []} error={!!error}/></>
}
