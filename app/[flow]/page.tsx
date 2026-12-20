import { notFound } from 'next/navigation'
import { AuthScreen } from '@/components/auth-screen'
import { safeDestination } from '@/lib/auth'

export default async function AuthPage({ params, searchParams }: {
  params: Promise<{ flow: string }>; searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { flow } = await params
  const query = await searchParams
  if (flow !== 'sign-in' && flow !== 'create-account' && flow !== 'reset-password') notFound()
  return <AuthScreen mode={flow} next={flow === 'sign-in' ? safeDestination(query.next) : undefined}
    invalidLink={query.error === 'invalid-link'} oauthError={query.error === 'oauth'} />
}
