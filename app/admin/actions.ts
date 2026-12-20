'use server'
import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { editorFields, sectionKinds } from '@/lib/admin-config'
import { slugify, type ContentKind, type FormField } from '@/lib/property-data'

export type EditState = { error?: string; message?: string }
const kinds = new Set<ContentKind>(['room','plan','terms','facility','media','section','form','settings','contact','faq'])
const protectedItems = new Set(['settings:property','contact:location','terms:charges','form:enquiry','form:visit'])
const validSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80
const refresh = () => { updateTag('avyan-published-content'); revalidatePath('/', 'layout'); revalidatePath('/admin', 'layout') }
const validSection = (section: string, kind: ContentKind) => sectionKinds[section] === kind ||
  (section === 'plans' && kind === 'terms') || (section === 'sections' && kind === 'faq')

export async function saveContent(_: EditState, form: FormData): Promise<EditState> {
  const { supabase } = await requireAdmin()
  const kind = String(form.get('kind')) as ContentKind
  const section = String(form.get('section') || '')
  if (!kinds.has(kind) || !validSection(section,kind)) return { error:'Invalid content type.' }
  const original = String(form.get('slug') || '')
  const slug = original || slugify(String(form.get('newSlug') || form.get('name') || '')).slice(0,80)
  if (!validSlug(slug)) return { error:'Enter a valid name or URL name.' }
  const data: Record<string, unknown> = {}
  for (const field of editorFields[kind]) {
    const value = String(form.get(field.key) ?? '').trim()
    if (field.required && !value) return { error:field.label + ' is required.' }
    if (value.length > 4000) return { error:field.label + ' is too long.' }
    if (field.type === 'number') {
      if (!/^\d+$/.test(value) || Number(value) > 100000000) return { error:'Enter a valid rent amount.' }
      data[field.key] = Number(value)
    } else data[field.key] = value
  }
  if (kind === 'settings') data.install = form.get('install') === 'on'
  if (kind === 'settings' && data.logo && !/^(\/media\/|https:\/\/)/.test(String(data.logo))) return { error:'Choose a valid logo URL.' }
  if (kind === 'room' || kind === 'section') {
    const media = form.getAll('selectedMedia').map(String).filter(u => /^(\/media\/|https:\/\/)/.test(u)).slice(0,100)
    data.media = media
    if (kind === 'room') data.cover = media.find(u => /\.(jpeg|jpg|png|webp)(\?|$)/i.test(u)) || ''
  }
  if (kind === 'plan' && (Number(data.max) < Number(data.min) || !['monthly','yearly'].includes(String(data.cycle)))) return { error:'Check the rent range and period.' }
  if (kind === 'media' && (!['photo','video'].includes(String(data.type)) || !/^(\/media\/|https:\/\/)/.test(String(data.url)))) return { error:'Choose a valid media URL and type.' }
  if (kind === 'form') {
    let fields: FormField[]
    try { fields = JSON.parse(String(form.get('fields') || '[]')) } catch { return { error:'Invalid form fields.' } }
    if (!Array.isArray(fields) || fields.length > 30 || fields.some(f => !f || !/^[a-z][a-z0-9_]{0,39}$/.test(f.key) || !f.label || f.label.length > 120 || !['text','tel','date','textarea','plan','email'].includes(f.type)) ||
      new Set(fields.map(f => f.key)).size !== fields.length || !fields.some(f => f.key === 'name' && f.required) || !fields.some(f => f.key === 'phone' && f.required))
      return { error:'Keep required name and phone fields, and use unique field names.' }
    data.fields = fields
  }
  const published = ['on','published'].includes(String(form.get('published')))
  const position = Number(form.get('position') || 0)
  if (!Number.isSafeInteger(position) || position < 0 || position > 100000) return { error:'Enter a valid display order.' }
  if (original) {
    const version = Number(form.get('version'))
    const { data:updated, error } = await supabase.from('property_content')
      .update({ data, published, position, version:version + 1, updated_at:new Date().toISOString() })
      .eq('kind',kind).eq('slug',slug).eq('version',version).select('id').maybeSingle()
    if (error || !updated) return { error:'Could not save. Reload the item and try again.' }
  } else {
    if (['settings','contact','terms'].includes(kind)) return { error:'This item already exists.' }
    const { error } = await supabase.from('property_content').insert({ kind, slug, data, published, position })
    if (error) return { error:'Could not create this item. Its URL name may already exist.' }
  }
  refresh()
  redirect('/admin/' + section)
}

export async function removeContent(form: FormData) {
  const { supabase } = await requireAdmin()
  const kind = String(form.get('kind')) as ContentKind, slug = String(form.get('slug')), section = String(form.get('section'))
  if (!kinds.has(kind) || !validSlug(slug) || protectedItems.has(kind + ':' + slug) || !validSection(section,kind))
    redirect('/admin/' + (sectionKinds[section] ? section : 'sections') + '?error=protected')
  if (kind === 'room' || kind === 'plan') {
    const { data, error } = await supabase.from('property_content').select('kind,data').in('kind',['room','plan'])
    if (error || data?.some(x => (kind === 'room' && x.kind === 'plan' && x.data.room === slug) ||
      (kind === 'plan' && x.kind === 'room' && x.data.plan === slug))) redirect('/admin/' + section + '?error=referenced')
  }
  const { error } = await supabase.from('property_content').delete().eq('kind',kind).eq('slug',slug)
  refresh()
  redirect('/admin/' + section + (error ? '?error=remove' : ''))
}

export async function saveRequest(_: EditState, form: FormData): Promise<EditState> {
  const { supabase } = await requireAdmin()
  const id = String(form.get('id')), status = String(form.get('status')), note = String(form.get('note') || '').trim()
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['new','contacted','confirmed','closed'].includes(status) || note.length > 4000) return { error:'Check the request details.' }
  const { error } = await supabase.from('property_requests').update({ status, updated_at:new Date().toISOString() }).eq('id',id)
  if (error) return { error:'Could not update request.' }
  const { error:noteError } = await supabase.from('property_request_notes').upsert({ request_id:id, note, updated_at:new Date().toISOString() })
  if (noteError) return { error:'Status saved, but the private note could not be saved.' }
  refresh()
  return { message:'Request updated.' }
}
export async function savePrices(_: EditState, form: FormData): Promise<EditState> {
  const { supabase } = await requireAdmin()
  let versions: {slug:string;version:number}[]
  try { versions = JSON.parse(String(form.get('versions'))) } catch { return { error:'Invalid plans.' } }
  if (!Array.isArray(versions) || versions.length > 100) return { error:'Invalid plans.' }
  const entries = []
  for (const p of versions) {
    if (!validSlug(p.slug) || !Number.isSafeInteger(p.version)) return { error:'Invalid plans.' }
    const value = String(form.get('price-' + p.slug) || '').replace(/[₹,\s]/g,'')
    const parts = value.split(/[–—-]/)
    if (parts.length > 2 || parts.some(v => !/^\d+$/.test(v))) return { error:'Enter a valid rent or range.' }
    const min = Number(parts[0]), max = Number(parts[1] || parts[0])
    if (max < min || max > 100000000) return { error:'Check the rent range.' }
    entries.push({ ...p,min,max })
  }
  const { error } = await supabase.rpc('save_property_prices',{p_items:entries})
  if (error) return { error:'Could not save prices. Reload and try again.' }
  refresh()
  return { message:'Prices saved.' }
}

export async function prepareUpload(filename: string, mime: string) {
  const { supabase } = await requireAdmin()
  const types: Record<string,string> = { 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm' }
  const ext = types[mime]
  if (!ext || filename.length > 255) return { error:'Choose a JPEG, PNG, WebP, MP4 or WebM file.' }
  const path = crypto.randomUUID() + '.' + ext
  const bucket = supabase.storage.from('avyan-media')
  const { data, error } = await bucket.createSignedUploadUrl(path)
  if (error || !data) return { error:'Media storage is unavailable. Check the migration.' }
  return { path, token:data.token, publicUrl:bucket.getPublicUrl(path).data.publicUrl }
}

export async function saveFormField(_: EditState, form: FormData): Promise<EditState> {
  const { supabase } = await requireAdmin()
  const slug = String(form.get('formSlug')), previous = String(form.get('previous') || '')
  const key = String(form.get('key') || ''), label = String(form.get('label') || '').trim()
  const type = String(form.get('type') || ''), required = form.get('required') === 'on'
  if (!validSlug(slug) || !/^[a-z][a-z0-9_]{0,39}$/.test(key) || !label || label.length > 120 ||
    !['text','tel','date','textarea','plan','email'].includes(type)) return { error:'Check the field details.' }
  const { data:item, error } = await supabase.from('property_content').select('data,version').eq('kind','form').eq('slug',slug).single()
  if (error || !item) return { error:'Form not found.' }
  const fields = Array.isArray(item.data.fields) ? item.data.fields as FormField[] : []
  if (fields.some(f => f.key === key && f.key !== previous) || fields.length >= 30 && !previous) return { error:'Use a unique field name.' }
  if (['name','phone'].includes(previous) && (key !== previous || !required)) return { error:'Name and phone must remain required.' }
  const field:FormField = { key,label,type:type as FormField['type'],required }
  const next = previous ? fields.map(f => f.key === previous ? field : f) : [...fields,field]
  const { data:saved, error:saveError } = await supabase.from('property_content')
    .update({ data:{ ...item.data, fields:next }, version:item.version + 1, updated_at:new Date().toISOString() })
    .eq('kind','form').eq('slug',slug).eq('version',item.version).select('id').maybeSingle()
  if (saveError || !saved) return { error:'Could not save. Reload and try again.' }
  refresh()
  redirect('/admin/forms/' + slug + '/edit')
}
export async function removeFormField(form: FormData) {
  const { supabase } = await requireAdmin()
  const slug = String(form.get('formSlug')), key = String(form.get('key'))
  if (!validSlug(slug) || ['name','phone'].includes(key)) redirect('/admin/forms')
  const { data:item } = await supabase.from('property_content').select('data,version').eq('kind','form').eq('slug',slug).single()
  if (item && Array.isArray(item.data.fields)) {
    const fields = (item.data.fields as FormField[]).filter(f => f.key !== key)
    await supabase.from('property_content').update({ data:{ ...item.data, fields }, version:item.version + 1 })
      .eq('kind','form').eq('slug',slug).eq('version',item.version)
    refresh()
  }
  redirect('/admin/forms/' + slug + '/edit')
}
