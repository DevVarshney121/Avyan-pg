import { Header } from '@/components/header'
import { GalleryPage } from '@/components/property-pages'
export const dynamic = 'force-dynamic'
export default async function Page({searchParams}: {searchParams:Promise<{item?:string}>}) {
  return <><Header/><GalleryPage video initialItem={(await searchParams).item}/></>
}
