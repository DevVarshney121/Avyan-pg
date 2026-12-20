'use client'
import { useActionState, useState } from 'react'
import { AdminLink as Link, useAdminMode } from './admin-link'
import { createBrowserClient } from '@supabase/ssr'
import { saveContent, prepareUpload } from '@/app/admin/actions'
import { editorFields } from '@/lib/admin-config'
import { defaultFields, str, type Content, type ContentKind, type FormField } from '@/lib/property-data'
import { Icon, facilityIcon } from './icon'

export function ContentEditor({ section, kind, item, all, config }: {
  section:string; kind:ContentKind; item?:Content; all:Content[]; config?:{ url:string; key:string }
}) {
  const mode = useAdminMode()
  const [state, action, pending] = useActionState(saveContent, {})
  const [mediaUrl, setMediaUrl] = useState(item ? str(item, 'url') : '')
  const [mediaType, setMediaType] = useState(item ? str(item, 'type') : 'photo')
  const [mediaName, setMediaName] = useState(item ? str(item, 'name') : '')
  const [uploadState, setUploadState] = useState('')
  const [plan, setPlan] = useState(item ? str(item,'plan') : '')
  const [logo, setLogo] = useState(item ? str(item,'logo') : '')
  const [install, setInstall] = useState(item?.data.install !== false ? 'on' : '')
  const fields = item?.data.fields as FormField[] | undefined
  const values = item?.data || {}
  async function upload(file?: File) {
    if (!file) return
    if (mode === 'demo') {
      if (!['image/jpeg','image/png','image/webp','video/mp4','video/webm'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        setUploadState('Demo files must be supported images or videos under 2 MB.'); return
      }
      const reader = new FileReader()
      reader.onload = () => {
        setMediaUrl(String(reader.result)); setMediaType(file.type.startsWith('video/') ? 'video' : 'photo')
        if (!item) setMediaName(file.name.replace(/\.[^.]+$/, ''))
        setUploadState('Ready to save in this browser.')
      }
      reader.onerror = () => setUploadState('Could not read the file.')
      reader.readAsDataURL(file); return
    }
    if (!config) { setUploadState('Storage is not configured.'); return }
    if (file.size > 100 * 1024 * 1024) { setUploadState('File must be under 100 MB.'); return }
    setUploadState('Uploading…')
    try {
      const result = await prepareUpload(file.name, file.type)
      if (!result.path || !result.token || !result.publicUrl) { setUploadState(result.error || 'Upload unavailable.'); return }
      const db = createBrowserClient(config.url, config.key)
      const { error } = await db.storage.from('avyan-media').uploadToSignedUrl(result.path, result.token, file, { contentType:file.type })
      if (error) { setUploadState('Upload failed. Please try again.'); return }
      setMediaUrl(result.publicUrl)
      setMediaType(file.type.startsWith('video/') ? 'video' : 'photo')
      if (!item) setMediaName(file.name.replace(/\.[^.]+$/, ''))
      setUploadState('Uploaded. Save the item to publish it.')
    } catch { setUploadState('Upload failed. Please try again.') }
  }
  async function uploadLogo(file?: File) {
    if (!file) return
    if (mode === 'demo') {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 1024 * 1024) {
        setUploadState('Choose an image under 1 MB for the demo logo.'); return
      }
      const reader = new FileReader()
      reader.onload = () => { setLogo(String(reader.result)); setUploadState('Ready to save in this browser.') }
      reader.onerror = () => setUploadState('Could not read the file.')
      reader.readAsDataURL(file); return
    }
    if (!config || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 100 * 1024 * 1024) {
      setUploadState('Choose a JPEG, PNG or WebP logo after configuring storage.'); return
    }
    setUploadState('Uploading…')
    try {
      const result = await prepareUpload(file.name,file.type)
      if (!result.path || !result.token || !result.publicUrl) { setUploadState(result.error || 'Upload unavailable.'); return }
      const db = createBrowserClient(config.url,config.key)
      const {error} = await db.storage.from('avyan-media').uploadToSignedUrl(result.path,result.token,file,{contentType:file.type})
      if (error) { setUploadState('Upload failed.'); return }
      setLogo(result.publicUrl); setUploadState('Logo uploaded. Save settings to apply it.')
    } catch { setUploadState('Upload failed.') }
  }
  return <form action={action} className={'admin-editor ' + kind + '-editor'}>
    {kind === 'facility' && item && <div className="facility-editor-heading"><Icon name={facilityIcon(item.slug)}/>{str(item,'name')}</div>}
    <input type="hidden" name="section" value={section}/><input type="hidden" name="kind" value={kind}/>
    {item && <><input type="hidden" name="slug" value={item.slug}/><input type="hidden" name="version" value={item.version}/></>}
    {kind === 'media' && <>
      {mediaUrl ? <div className="editor-media-preview">{mediaType === 'video' ?
        <video controls preload="metadata" src={mediaUrl} poster={item ? str(item,'poster') : undefined}/> :
        <img src={mediaUrl} alt={mediaName || 'Property photo'}/>}</div> :
        <div className="upload-area"><Icon name="image"/><label className="pill primary">Choose files
          <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={e => upload(e.target.files?.[0])}/></label></div>}
      <input type="hidden" name="url" value={mediaUrl}/><input type="hidden" name="type" value={mediaType}/>
      <div className="media-editor-fields">
      <input type="hidden" name="name" value={mediaName}/>
      <label>Room or section<select name="destination" defaultValue={item ? str(item,'destination','gallery') : 'gallery'}>
        <option value="">Choose room or gallery</option><option value="gallery">Gallery</option><option value="home">Home</option>
        {all.filter(x => x.kind === 'room').map(x => <option key={x.slug} value={x.slug}>{str(x,'name')}</option>)}
      </select></label>
      <label>Caption<input name="caption" defaultValue={item ? str(item,'caption') : ''} placeholder="Enter a short description"/></label>
      <input type="hidden" name="poster" value={item ? str(item,'poster') : ''}/>
      {item && (config || mode === 'demo') && <label>Replace file<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={e => upload(e.target.files?.[0])}/></label>}
      {uploadState && <p role="status">{uploadState}</p>}
      </div>
    </>}
    {kind !== 'media' && editorFields[kind].map(field => {
      const value = values[field.key]
      if (kind === 'room' && field.key === 'plan') {
        const select = <select value={plan} onChange={e => setPlan(e.target.value)}>
          <option value="">Choose plan</option>
          {all.filter(x => x.kind === 'plan').map(x => <option key={x.slug} value={x.slug}>{str(x,'name')} · {str(x,'cycle')}</option>)}
        </select>
        return <div className="room-plan-field" key={field.key}>
          <input type="hidden" name="plan" value={plan}/>
          <label className="desktop-plan-select">Rent plan{select}</label>
          <details className="mobile-plan-select editor-choice"><summary><Icon name="bed"/> Rent plan <Icon name="chevron" className="choice-chevron"/><small>Set the price and inclusions</small></summary>
            <label>Choose plan{select}</label></details>
        </div>
      }
      if (kind === 'settings' && field.key === 'logo') return <div className="logo-field" key={field.key}>
        <input type="hidden" name="logo" value={logo}/>
        <label className="desktop-logo-field">Logo<input value={logo} onChange={e => setLogo(e.target.value)} placeholder="Use wordmark or upload logo"/></label>
        <details className="editor-choice mobile-logo-field"><summary><Icon name="image"/> Logo <Icon name="chevron" className="choice-chevron"/>
          <small>Text wordmark / Upload logo</small></summary>
          <label>Logo URL<input value={logo} onChange={e => setLogo(e.target.value)} placeholder="Leave empty for wordmark"/></label>
        </details>
        {(config || mode === 'demo') && <label className="logo-upload">Upload logo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => uploadLogo(e.target.files?.[0])}/></label>}
        {uploadState && <p role="status">{uploadState}</p>}
      </div>
      if (kind === 'room' && field.key === 'cover' || kind === 'section' && field.key === 'text') return <div className={'editor-field ' + (kind === 'room' ? 'room-media-field' : 'section-media-field')} key={field.key}>
        {kind === 'section' && <label>{field.label}<textarea name={field.key} defaultValue={String(value || '')}/></label>}
        <span className="desktop-media-title">{kind === 'room' ? 'Room media' : 'Section media'}</span>
        <details className="editor-choice">
        <summary><Icon name="image"/> <span className="desktop-media-label">Choose files</span>
          <span className="mobile-media-label">{kind === 'room' ? 'Photos & videos' : 'Section media'}</span><Icon name="chevron" className="choice-chevron"/>
          <small>{kind === 'room' ? 'Choose files for this room' : 'Choose photos or video'}</small></summary>
        {all.filter(x => x.kind === 'media').map(x => <label className="check-label" key={x.slug}>
          <input type="checkbox" name="selectedMedia" value={str(x,'url')} defaultChecked={Array.isArray(values.media) ?
            (values.media as string[]).includes(str(x,'url')) : values.cover === str(x,'url')}/>{str(x,'name')}</label>)}
        </details></div>
      let options = field.options || []
      if (field.key === 'room') options = all.filter(x => x.kind === 'room').map(x => x.slug)
      if (field.key === 'plan') options = all.filter(x => x.kind === 'plan').map(x => x.slug)
      if (field.key === 'cover') options = all.filter(x => x.kind === 'media' && str(x,'type') === 'photo').map(x => str(x,'url'))
      return <label key={field.key}>{field.label}
        {field.type === 'textarea' ? <textarea name={field.key} defaultValue={String(value || '')} required={field.required}/> :
          field.type === 'select' ? <select name={field.key} defaultValue={String(value || '')} required={field.required}>
            <option value="">Choose {field.label.toLowerCase()}</option>
            {options.map(o => <option key={o} value={o}>{all.find(x => x.slug === o)?.data.name as string || o}</option>)}
          </select> : <input name={field.key} type={field.type === 'number' ? 'number' : 'text'} min={field.type === 'number' ? 0 : undefined}
            required={field.required} placeholder={kind === 'room' && field.key === 'name' ? 'Sharing type' :
              field.key === 'roomName' ? 'Enter a room label' : kind === 'section' && field.key === 'name' ? 'Enter heading' : undefined}
            defaultValue={String(value ?? '')}/>}
      </label>
    })}
    {kind === 'form' && <>
      <input type="hidden" name="fields" value={JSON.stringify(fields || defaultFields)}/>
      {item && <div className="field-list">{(fields || defaultFields).map(f => <Link key={f.key} href={'/admin/forms/' + item.slug + '/fields/' + f.key + '/edit'}>
        <strong>{f.label}</strong><span>{f.required ? 'Required' : 'Optional'}</span><Icon name="chevron"/></Link>)}</div>}
      {item && <Link className="pill" href={'/admin/forms/' + item.slug + '/fields/new'}>+ Add field</Link>}
    </>}
    {kind === 'settings' ? <div className="install-field">
      <input type="hidden" name="install" value={install}/>
      <label className="desktop-install-field">Install app<select value={install} onChange={e => setInstall(e.target.value)}>
        <option value="on">Show on account page</option><option value="">Hide on account page</option></select></label>
      <details className="editor-choice mobile-install-field"><summary><Icon name="home"/> Install app <Icon name="chevron" className="choice-chevron"/>
        <small>Show install option on the account page</small></summary><label>Visibility<select value={install} onChange={e => setInstall(e.target.value)}>
        <option value="on">Show on account page</option><option value="">Hide on account page</option></select></label></details>
    </div> : null}
    {kind === 'section' ? <label className="section-position">Display order<input name="position" type="number" min="0" defaultValue={item?.position ?? 0}/></label> :
      <input type="hidden" name="position" value={item?.position ?? 0}/>}
    {['section','facility','form'].includes(kind) ? <label>Website visibility<select name="published" defaultValue={item?.published === false ? '' : 'published'}>
      <option value="published">Visible</option><option value="">Draft</option></select></label> :
      <input type="hidden" name="published" value={item?.published === false ? '' : 'published'}/>}
    {state.error && <p className="error" role="alert">{state.error}</p>}
    <div className="editor-actions">
      {kind === 'contact' && <a className="pill map-check" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(item ? str(item,'pin') : '')} target="_blank" rel="noreferrer">Check pin in Google Maps</a>}
      <button className="pill primary" disabled={pending || kind === 'media' && !mediaUrl}>{pending ? 'Saving…' :
      kind === 'room' ? <><span className="desktop-save-label">Save changes</span><span className="mobile-save-label">Save room</span></> :
      kind === 'facility' ? <><span className="desktop-save-label">Save changes</span><span className="mobile-save-label">Save facility</span></> : kind === 'form' ? 'Save form' :
      kind === 'section' ? 'Save section' : kind === 'terms' ? 'Save terms' : kind === 'settings' ? 'Save settings' :
          kind === 'contact' ? 'Save contact details' : kind === 'media' ? 'Save to gallery' : item ? 'Save changes' : 'Create'}</button>
      <Link className={'pill ' + (item ? 'editor-cancel' : '')} href={'/admin/' + section}>Cancel</Link>
      {item && !['settings','contact','terms'].includes(kind) && <Link className="remove-link" href={'/admin/remove/' + kind + '/' + item.slug + '?section=' + section}>
        <span className="desktop-remove-label">Remove</span><span className="mobile-remove-label">Remove {kind === 'media' ? 'file' : kind}</span></Link>}</div>
  </form>
}

export function RequestEditor({ id, status, note }: { id:string; status:string; note:string }) {
  const [state, action, pending] = useActionState(importedSaveRequest, {})
  return <form action={action} className="admin-editor">
    <input type="hidden" name="id" value={id}/>
    <label>Update status<select name="status" defaultValue={status}>{['new','contacted','confirmed','closed'].map(s => <option key={s}>{s}</option>)}</select></label>
    <label>Private note<textarea name="note" defaultValue={note} maxLength={4000} placeholder="Add follow-up details"/></label>
    {state.error && <p className="error" role="alert">{state.error}</p>}
    {state.message && <p className="notice" role="status">{state.message}</p>}
    <button className="pill primary" disabled={pending}>Save update</button>
  </form>
}
import { saveRequest as importedSaveRequest } from '@/app/admin/actions'
