import { cookies } from 'next/headers'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { getContent, findContent } from '@/lib/content'
import { str } from '@/lib/property-data'
import { SiteNavigation } from './site-navigation'

export async function Header() {
  let signedIn = false
  const store = await cookies()
  if (supabaseConfigured() && store.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))) {
    try {
      const db = await createClient()
      const { data, error } = await db.auth.getUser()
      signedIn = !error && !!data.user
    } catch {}
  }
  const settings = findContent(await getContent(), 'settings', 'property')
  return <SiteNavigation signedIn={signedIn} name={str(settings, 'name', 'Avyan Residency')} category={str(settings, 'category', 'PG & Hostel')}
    logo={str(settings,'logo')}/>
}
