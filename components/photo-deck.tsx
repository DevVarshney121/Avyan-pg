'use client'
import { DemoLink as Link } from './demo-link'
import { useState } from 'react'

export function PhotoDeck({ photos, galleryHref = '/gallery' }: { photos: string[]; galleryHref?:string }) {
  const [index, setIndex] = useState(0)
  if (!photos.length) return null
  const ordered = photos
  const at = (offset: number) => ordered[(index + offset) % ordered.length]
  return <div className="photo-deck" aria-label="Property photographs">
    <button className="deck-back deck-left" aria-label="Previous photograph" onClick={() => setIndex((index + photos.length - 1) % photos.length)}>
      {/* Original property photographs */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(1)} alt="" />
    </button>
    <button className="deck-back deck-right" aria-label="Next photograph" onClick={() => setIndex((index + 1) % photos.length)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(2)} alt="" />
    </button>
    <div className="deck-front">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(0)} alt="Room at Avyan Residency" />
      <Link href={galleryHref} className="pill">View gallery</Link>
    </div>
  </div>
}
