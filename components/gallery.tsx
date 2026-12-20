'use client'
import { useEffect, useRef, useState } from 'react'
import { str, type Content } from '@/lib/property-data'
import { photoPreview } from '@/lib/media-preview'

export function Gallery({ items, video, rooms = [], initialItem }: { items: Content[]; video: boolean; rooms?: Content[]; initialItem?: string }) {
  const initialIndex = items.findIndex(x => x.slug === initialItem)
  const [selected, setSelected] = useState<number | null>(initialIndex < 0 ? null : initialIndex)
  const [room, setRoom] = useState('all')
  const assigned = rooms.map(r => ({ room:r, urls:[str(r,'cover'), ...(Array.isArray(r.data.media) ? r.data.media as string[] : [])].filter(Boolean) }))
    .filter(r => items.some(item => r.urls.includes(str(item,'url'))))
  const visible = room === 'all' ? items : items.filter(item => assigned.find(r => r.room.slug === room)?.urls.includes(str(item,'url')))
  const dialog = useRef<HTMLDialogElement>(null)
  const open = selected !== null
  useEffect(() => {
    const el = dialog.current
    if (open && !el?.open) el?.showModal()
    if (!open && el?.open) el.close()
  }, [open])
  const move = (offset: number) => setSelected(i => i === null ? null : (i + offset + visible.length) % visible.length)
  const current = selected === null ? undefined : visible[selected]
  return <>
    {assigned.length > 0 && <div className="gallery-filters" aria-label="Filter gallery by room">
      {[{slug:'all',name:'All'}, ...assigned.map(r => ({slug:r.room.slug,name:str(r.room,'name')}))].map(r =>
        <button key={r.slug} className={'pill '+(room===r.slug?'primary':'')} aria-pressed={room===r.slug} onClick={() => { setRoom(r.slug); setSelected(null) }}>{r.name}</button>)}
    </div>}
    <div className="gallery-grid">{visible.map((item, i) => <button key={item.slug} className="gallery-tile" onClick={() => setSelected(i)} aria-label={'Open ' + str(item, 'name')}>
      {video ? <>{str(item,'poster') ? <img src={str(item, 'poster')} alt=""/> :
        <video src={str(item,'url')} preload="none" muted playsInline/>}<span className="play-mark">▶</span></> : <img src={photoPreview(str(item, 'url'))} alt={str(item, 'name')} loading="lazy" decoding="async"/>}
    </button>)}</div>
    <dialog ref={dialog} className="gallery-dialog" onClose={() => setSelected(null)}
      onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}
      onKeyDown={e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }}>
      {current && <div><button className="close-dialog" onClick={() => setSelected(null)} aria-label="Close">×</button>
        {video ? <video key={current.slug} controls autoPlay playsInline poster={str(current, 'poster')} src={str(current, 'url')}/> :
          <img src={str(current, 'url')} alt={str(current, 'name')}/>}
        <div className="dialog-controls"><button onClick={() => move(-1)}>Previous</button><span>{(selected ?? 0) + 1} / {visible.length}</span><button onClick={() => move(1)}>Next</button></div>
      </div>}
    </dialog>
  </>
}
