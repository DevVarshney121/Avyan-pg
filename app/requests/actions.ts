'use server'
import { redirect } from 'next/navigation'
import { createClient, supabaseConfigured } from '@/lib/supabase/server'
import { getContent, findContent } from '@/lib/content'
import { defaultFields, type FormField } from '@/lib/property-data'

export type RequestState = { error?: string }
export async function submitRequest(_: RequestState, form: FormData): Promise<RequestState> {
  const type = String(form.get('type') || '')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(type) || type.length > 80) return { error: 'Invalid request type.' }
  if (!supabaseConfigured()) return { error: 'Requests are temporarily unavailable. Please call the PG.' }
  const content = await getContent()
  const config = findContent(content, 'form', type)
  if (!config) return { error: 'This form is currently unavailable.' }
  const fields = Array.isArray(config.data.fields) ? config.data.fields as FormField[] : defaultFields
  const answers: Record<string, string> = {}
  for (const field of fields) {
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(field.key)) continue
    const value = String(form.get(field.key) || '').trim()
    if (field.required && !value) return { error: 'Please complete ' + field.label + '.' }
    if (value.length > (field.type === 'textarea' ? 2000 : 160)) return { error: field.label + ' is too long.' }
    if (value && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { error: 'Enter a valid email.' }
    if (value && field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return { error: 'Choose a valid date.' }
    if (value && field.type === 'plan' && !findContent(content, 'plan', value)) return { error: 'Choose an available rent plan.' }
    answers[field.key] = value
  }
  if (!answers.name || !/^\d{10,15}$/.test((answers.phone || '').replace(/\D/g, ''))) return { error: 'Enter your name and a valid mobile number.' }
  const db = await createClient()
  const { error } = await db.rpc('submit_property_request', { p_type: type, p_answers: answers })
  if (error) return { error: error.message.includes('limit') ? 'Request limit reached. Please try again later.' : 'Unable to send your request. Please try again or call the PG.' }
  redirect('/request-sent?type=' + encodeURIComponent(type))
}
