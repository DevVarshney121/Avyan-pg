'use client'
import { useActionState } from 'react'
import { AdminLink as Link } from './admin-link'
import { saveFormField, removeFormField } from '@/app/admin/actions'
import type { FormField } from '@/lib/property-data'
export function FormFieldEditor({ slug, field }: { slug:string; field?:FormField }) {
  const [state, action, pending] = useActionState(saveFormField,{})
  const locked = field && ['name','phone'].includes(field.key)
  return <>
    <form action={action} className="admin-editor">
      <input type="hidden" name="formSlug" value={slug}/><input type="hidden" name="previous" value={field?.key || ''}/>
      <label>Field label<input name="label" defaultValue={field?.label} required/></label>
      <label>Field name<input name="key" defaultValue={field?.key} readOnly={!!locked} required pattern="[a-z][a-z0-9_]{0,39}"/></label>
      <label>Field type<select name="type" defaultValue={field?.type || 'text'}>{['text','tel','date','textarea','plan','email'].map(t => <option key={t}>{t}</option>)}</select></label>
      <label className="check-label"><input type="checkbox" name="required" defaultChecked={field?.required || !!locked} disabled={!!locked}/> Required</label>
      {locked && <input type="hidden" name="required" value="on"/>}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="editor-actions"><button className="pill primary" disabled={pending}>Save field</button>
        <Link className="pill" href={'/admin/forms/' + slug + '/edit'}>Cancel</Link></div>
    </form>
    {field && !locked && <form action={removeFormField}><input type="hidden" name="formSlug" value={slug}/>
      <input type="hidden" name="key" value={field.key}/><button className="remove-link">Remove field</button></form>}
  </>
}
