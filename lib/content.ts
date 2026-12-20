import { cache } from 'react'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { initialContent, type Content, type ContentKind } from '@/lib/property-data'

// Public reads are restricted by database policies. The reference content is
// available before the database migration has been applied.
export const getContent = cache(async (): Promise<Content[]> => {
  if (!supabaseConfigured()) return initialContent
  try {
    const db = await createClient()
    const { data, error } = await db.from('property_content').select('id,kind,slug,data,position,published,version')
      .eq('published', true).order('position')
    if (error || !data) return initialContent
    return data as Content[]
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
