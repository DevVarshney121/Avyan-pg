'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Icon } from './icon'
import { price, str, type Content } from '@/lib/property-data'
import { photoPreview } from '@/lib/media-preview'

export function RoomExplorer({ rooms, plans }: { rooms: Content[]; plans: Content[] }) {
  const [cycle, setCycle] = useState('all')
  const options = [['all','All plans'], ['monthly','Monthly'], ['yearly','Yearly']]
    .filter(([key]) => key === 'all' || plans.some(p => str(p,'cycle') === key))
  const visible = rooms.filter(room => cycle === 'all' || plans.some(p => str(p,'room') === room.slug && str(p,'cycle') === cycle))
  return <div className="room-explorer">
    <div className="gallery-filters" aria-label="Filter rooms by rent period">{options.map(([key,label]) =>
      <button key={key} className={'pill '+(cycle === key ? 'primary' : '')} aria-pressed={cycle === key} onClick={() => setCycle(key)}>{label}</button>)}</div>
    <div className="desktop-room-grid">{visible.map(room => {
      const roomPlans=plans.filter(p => str(p,'room') === room.slug && (cycle === 'all' || str(p,'cycle') === cycle))
      const cover=str(room,'cover')
      return <article className="web-room-card" key={room.slug}><Link className="web-room-image" href={'/rooms/'+room.slug}>
        {cover ? <img src={photoPreview(cover)} alt={str(room,'name')} loading="lazy"/> : <span className="web-room-icon"><Icon name="bed"/></span>}</Link>
        <div className="web-card-body"><h2>{str(room,'name')}</h2><p>{str(room,'description')}</p>
          <div className="room-price-list">{roomPlans.map(p => <strong key={p.slug}>{price(p)}</strong>)}</div>
          <Link className="pill" href={'/rooms/'+room.slug}>View details <Icon name="chevron"/></Link></div></article>
    })}</div>
    {!visible.length && <p>No rooms are listed for this rent period.</p>}
  </div>
}
