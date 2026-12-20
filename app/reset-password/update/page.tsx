export const dynamic = 'force-dynamic'

import { AuthScreen } from '@/components/auth-screen'
import { requireUser } from '@/lib/auth'

export default async function ResetPasswordUpdate() {
  await requireUser('/account')
  return <AuthScreen mode="update-password" />
}
