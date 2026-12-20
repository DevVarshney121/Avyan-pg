import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Avyan Residency',
  description: 'Avyan Residency PG & Hostel account portal',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>
}
