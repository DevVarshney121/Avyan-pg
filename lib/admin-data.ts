import { requireAdmin } from './auth'
import type { Content } from './property-data'
export async function getAdminContent() {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase.from('property_content').select('id,kind,slug,data,position,published,version').order('position')
  if (error) throw new Error('Database migration is required to manage property content.')
  return data as Content[]
}
export async function getAdminRequests(type?: string, search = '', status = '', date = '') {
  const { supabase } = await requireAdmin()
  let query = supabase.from('property_requests').select('*').order('created_at', { ascending:false })
  if (type) query = query.eq('type', type)
  const safe = search.replace(/[^a-zA-Z0-9 +]/g,'').slice(0,80)
  if (safe) {
    const digits = safe.replace(/\D/g,'')
    query = digits ? query.or('name.ilike.%' + safe + '%,phone.ilike.%' + digits + '%') : query.ilike('name','%' + safe + '%')
  }
  if (['new','contacted','confirmed','closed'].includes(status)) query = query.eq('status',status)
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) query = query.eq('answers->>date',date)
  const { data, error } = await query
  if (error) throw new Error('Unable to load requests. Check the database migration.')
  return data || []
}
