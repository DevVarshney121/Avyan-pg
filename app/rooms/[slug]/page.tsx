import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { RoomPage } from '@/components/property-pages'
import { getContent, findContent } from '@/lib/content'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!findContent(await getContent(), 'room', slug)) notFound()
  return <><Header/><RoomPage slug={slug}/></>
}
