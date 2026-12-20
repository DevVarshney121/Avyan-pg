import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { RequestForm } from '@/components/request-form'
import { getContent, findContent, byKind } from '@/lib/content'
import { str, type FormField } from '@/lib/property-data'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, items = await getContent(), form = findContent(items, 'form', slug)
  if (!form) notFound()
  return <><Header/><main className="site-main form-page"><h1>{str(form, 'name')}</h1>
    <RequestForm type={slug} fields={form.data.fields as FormField[]}
      plans={byKind(items, 'plan').map(p => ({ slug:p.slug, name:str(p, 'name') + ' · ' + str(p, 'cycle') }))}/>
  </main></>
}
