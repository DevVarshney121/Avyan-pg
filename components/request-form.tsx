'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { submitRequest } from '@/app/requests/actions'
import { defaultFields, type FormField } from '@/lib/property-data'

export function RequestForm({ type, fields = defaultFields, plans, room }: {
  type: string; fields?: FormField[]; plans: { slug: string; name: string }[]; room?: string
}) {
  const [state, action, pending] = useActionState(submitRequest, {})
  const selected = plans.find(p => p.slug.startsWith((room || '') + '-'))?.slug || ''
  return <form action={action} className="property-form">
    <input type="hidden" name="type" value={type}/>
    {fields.map(f => <label key={f.key}>{f.label}{!f.required && ' (optional)'}
      {f.type === 'textarea' ? <textarea name={f.key} required={f.required} maxLength={2000} placeholder="Write your question"/> :
        f.type === 'plan' ? <select name={f.key} required={f.required} defaultValue={selected}>
          <option value="">Monthly sharing or yearly double</option>
          {plans.map(p => <option value={p.slug} key={p.slug}>{p.name}</option>)}
        </select> :
        <input name={f.key} type={f.type} required={f.required} maxLength={160}
          placeholder={f.key === 'name' ? 'Enter your name' : f.key === 'phone' ? '+91   Mobile number' : f.type === 'date' ? 'Choose a date' : f.label}
          autoComplete={f.key === 'name' ? 'name' : f.key === 'phone' ? 'tel' : undefined}/>}
    </label>)}
    <p className="muted">The PG team may contact you about this request.</p>
    {state.error && <p role="alert" className="error">{state.error}</p>}
    <button className="pill primary" disabled={pending}>{pending ? 'Sending…' : type === 'visit' ? 'Request visit' : type === 'enquiry' ? 'Send enquiry' : 'Send request'}</button>
    <Link className="text-link" href="/rooms">Back to rooms</Link>
  </form>
}
