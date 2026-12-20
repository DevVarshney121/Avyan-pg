'use client'

import Link from 'next/link'
import type { MouseEvent, ReactNode } from 'react'

// Demo pages share one client workspace. Keep transitions local so edits and
// navigation do not wait for a server response. Next integrates native history.
export function navigateDemo(href: string, replace = false) {
  if (replace) window.history.replaceState(null, '', href)
  else window.history.pushState(null, '', href)
  window.scrollTo(0, 0)
}

export function DemoLink({href, children, className, onClick}: {
  href:string; children:ReactNode; className?:string; onClick?:() => void
}) {
  function follow(event:MouseEvent<HTMLAnchorElement>) {
    onClick?.()
    if (!href.startsWith('/demo/') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigateDemo(href)
  }
  if (!href.startsWith('/demo/')) return <Link href={href} className={className} onClick={onClick}>{children}</Link>
  return <a href={href} className={className} onClick={follow}>{children}</a>
}
