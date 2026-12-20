'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
export function SiteRuntime() {
  const path = usePathname()
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  useEffect(() => {
    const root = path.split('/')[1]
    const pages:Record<string,string> = {'':'Home',rooms:'Rooms',facilities:'Facilities',gallery:'Gallery',location:'Location',about:'About',
      plans:'Plans',faq:'FAQ',enquiry:'Forms',visit:'Forms',forms:'Forms'}
    const page = pages[root]
    if (!page) return
    try {
      const session = !sessionStorage.getItem('avyan-visit')
      sessionStorage.setItem('avyan-visit','1')
      fetch('/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page,session}),keepalive:true})
        .then(r => { if (!r.ok && session) sessionStorage.removeItem('avyan-visit') }).catch(() => { if (session) sessionStorage.removeItem('avyan-visit') })
    } catch {}
  }, [path])
  return null
}
