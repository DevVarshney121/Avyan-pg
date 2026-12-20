import { Header } from '@/components/header'
import { AccountView } from '@/components/account-views'
import { requireUser } from '@/lib/auth'
import { getContent } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function AccountPage() {
  await requireUser('/account')
  return <><Header/><AccountView content={await getContent()}/></>
}
