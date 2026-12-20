import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig, isSupabaseConfigured, isPublicSupabaseKey } from '@/lib/supabase/config'
import { initialContent, type Content, type ContentKind } from '@/lib/property-data'

// Only published content is cached. This client has no user session or cookies.
const publishedContent = unstable_cache(async (url:string, key:string):Promise<Content[]> => {
  const db = createClient(url, key, { auth:{ persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } })
  const { data, error } = await db.from('property_content').select('id,kind,slug,data,position,published,version')
    .eq('published', true).order('position')
  if (error || !data) throw new Error('Published content unavailable')
  return data as Content[]
}, ['avyan-published-content-v1'], { tags:['avyan-published-content'], revalidate:300 })

export const getContent = cache(async (): Promise<Content[]> => {
  const { url, key } = getSupabaseConfig()
  if (!url || !key || !isSupabaseConfigured(url,key) || !isPublicSupabaseKey(key)) return initialContent
  try {
    return await publishedContent(url,key)
  } catch {
    return initialContent
  }
})
export function byKind(items: Content[], kind: ContentKind) {
  return items.filter(x => x.kind === kind).sort((a, b) => a.position - b.position)
}
export function findContent(items: Content[], kind: ContentKind, slug: string) {
  return items.find(x => x.kind === kind && x.slug === slug)
}
