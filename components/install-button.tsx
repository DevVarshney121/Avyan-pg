'use client'
import { useEffect, useState } from 'react'
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
export function InstallButton() {
  const [event, setEvent] = useState<InstallEvent | null>(null)
  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  return event ? <button className="pill primary" onClick={async () => { await event.prompt(); await event.userChoice; setEvent(null) }}>Install app</button> : null
}
