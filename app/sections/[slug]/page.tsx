import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { SiteFooter, PageHeading } from '@/components/public-ui'
import { getContent, findContent } from '@/lib/content'
import { str } from '@/lib/property-data'

export const dynamic = 'force-dynamic'
export default async function SectionPage({ params }: { params:Promise<{slug:string}> }) {
  const { slug } = await params
  const items = await getContent(), section = findContent(items, 'section', slug)
  if (!section) notFound()
  const media = Array.isArray(section.data.media) ? section.data.media as string[] : []
  return <><Header/><main className="site-main">
    <PageHeading title={str(section,'name')}/>
    {str(section,'text').split('\n').filter(Boolean).map((line,i) => <p key={i}>{line}</p>)}
    <div className="gallery-grid">{media.map(url => /\.(mp4|webm)(\?|$)/i.test(url) ?
      <video key={url} controls preload="metadata" src={url}/> : <img key={url} src={url} alt="Property media"/>)}</div>
    <SiteFooter/>
  </main></>
}
