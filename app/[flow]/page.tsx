import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { AuthScreen } from '@/components/auth-screen'
import { safeDestination } from '@/lib/auth'
import { RoomsPage, FacilitiesPage, PlansPage, GalleryPage, LocationPage, AboutPage, FaqPage, ContactPage, EnquiryPage } from '@/components/property-pages'
import { InstallPage, RequestSentPage } from '@/components/utility-pages'
import { SiteFooter } from '@/components/public-ui'
export const dynamic = 'force-dynamic'
export default async function PublicPage({ params, searchParams }: {
  params: Promise<{ flow: string }>; searchParams: Promise<{ next?: string; error?: string; room?: string; type?: string; item?: string }>
}) {
  const { flow } = await params, query = await searchParams
  if (['login','sign-in','signup','create-account','forgot-password','reset-password'].includes(flow)) {
    const mode = flow === 'login' || flow === 'sign-in' ? 'sign-in' :
      flow === 'signup' || flow === 'create-account' ? 'create-account' : 'reset-password'
    return <AuthScreen mode={mode} next={mode === 'sign-in' ? safeDestination(query.next) : undefined}
      invalidLink={query.error === 'invalid-link'} oauthError={query.error === 'oauth'}/>
  }
  const pages: Record<string, React.ReactNode> = {
    rooms: <RoomsPage/>, facilities: <FacilitiesPage/>, plans: <PlansPage/>, gallery: <GalleryPage initialItem={query.item}/>,
    location: <LocationPage/>, about: <AboutPage/>, faq: <FaqPage/>, contact: <ContactPage/>, enquiry: <EnquiryPage type="enquiry" room={query.room}/>,
    visit: <EnquiryPage type="visit" room={query.room}/>, 'request-sent': <RequestSentPage type={query.type}/>, install: <InstallPage/>,
  }
  if (!Object.hasOwn(pages, flow)) notFound()
  return <><Header/>{pages[flow]}{['enquiry','visit','request-sent','install'].includes(flow) && <SiteFooter/>}</>
}
