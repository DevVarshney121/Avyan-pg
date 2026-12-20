'use client'
import Link from 'next/link'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { DemoLink } from './demo-link'

const PreviewContext = createContext<'none'|'preview'|'demo'>('none')
export const useAdminMode = () => useContext(PreviewContext)
export function DemoAdminProvider({children}:{children:ReactNode}) {
  return <PreviewContext.Provider value="demo">{children}</PreviewContext.Provider>
}
export function AdminLink({ href, children, className, onClick }: {
  href:string; children:ReactNode; className?:string; onClick?:() => void
}) {
  const preview = useContext(PreviewContext)
  const target = preview !== 'none' && (href === '/admin' || href.startsWith('/admin/')) ?
    (preview === 'demo' ? '/demo' : '/preview') + href : href
  if (preview === 'demo') return <DemoLink href={target} className={className} onClick={onClick}>{children}</DemoLink>
  return <Link href={target} className={className} onClick={onClick}>{children}</Link>
}
export function AdminPreview({ children }: { children:ReactNode }) {
  const [notice,setNotice] = useState(false)
  return <PreviewContext.Provider value="preview">
    <div onSubmitCapture={event => {
      if (event.target instanceof HTMLFormElement && event.target.getAttribute('method') === 'get') return
      event.preventDefault(); event.stopPropagation(); setNotice(true)
    }}>
      {children}
      {notice && <div className="preview-notice" role="status">Development preview. Changes were not saved.
        <button onClick={() => setNotice(false)} aria-label="Dismiss">×</button></div>}
    </div>
  </PreviewContext.Provider>
}
