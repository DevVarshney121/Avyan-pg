export const dynamic = 'force-dynamic'

import { AuthScreen } from '@/components/auth-screen'
import { requireUser } from '@/lib/auth'

export default async function ProfilePage() {
  const { user } = await requireUser('/account/profile')
  const name = user.user_metadata?.full_name
  const phone = user.user_metadata?.contact_phone
  return <AuthScreen mode="profile" email={user.email ?? ''} fullName={typeof name === 'string' ? name : ''}
    phone={typeof phone === 'string' ? phone : ''} />
}
