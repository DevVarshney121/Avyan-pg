import type { Metadata, Viewport } from 'next'
import './globals.css'
import './admin-overrides.css'
import './admin-layouts.css'
import './public-overrides.css'
import './website.css'
import { SiteRuntime } from '@/components/site-runtime'

export const metadata: Metadata = {
  title: 'Avyan Residency',
  description: 'Explore rooms, facilities and visits at Avyan Residency PG & Hostel.',
}
export const viewport: Viewport = { themeColor: '#a64427' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<SiteRuntime/></body></html>
}
