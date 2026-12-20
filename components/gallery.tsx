'use client'
import { useEffect, useRef, useState } from 'react'
import { str, type Content } from '@/lib/property-data'
import { photoPreview } from '@/lib/media-preview'

export function Gallery({ items, video }: { items: Content[]; video: boolean }) {
  const [selected, setSelected] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const open = selected !== null
  useEffect(() => {
    const el = dialog.current
    if (open && !el?.open) el?.showModal()
    if (!open && el?.open) el.close()
  }, [open])
  const move = (offset: number) => setSelected(i => i === null ? null : (i + offset + items.length) % items.length)
  const current = selected === null ? undefined : items[selected]
  return <>
    <div className="gallery-grid">{items.map((item, i) => <button key={item.slug} className="gallery-tile" onClick={() => setSelected(i)} aria-label={'Open ' + str(item, 'name')}>
      {video ? <>{str(item,'poster') ? <img src={str(item, 'poster')} alt=""/> :
        <video src={str(item,'url')} preload="none" muted playsInline/>}<span className="play-mark">▶</span></> : <img src={photoPreview(str(item, 'url'))} alt={str(item, 'name')} loading="lazy" decoding="async"/>}
    </button>)}</div>
    <dialog ref={dialog} className="gallery-dialog" onClose={() => setSelected(null)}
      onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}
      onKeyDown={e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }}>
      {current && <div><button className="close-dialog" onClick={() => setSelected(null)} aria-label="Close">×</button>
        {video ? <video key={current.slug} controls autoPlay playsInline poster={str(current, 'poster')} src={str(current, 'url')}/> :
          <img src={str(current, 'url')} alt={str(current, 'name')}/>}
        <div className="dialog-controls"><button onClick={() => move(-1)}>Previous</button><span>{(selected ?? 0) + 1} / {items.length}</span><button onClick={() => move(1)}>Next</button></div>
      </div>}
    </dialog>
  </>
}
