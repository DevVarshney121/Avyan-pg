import { Header } from '@/components/header'
import { HomePage } from '@/components/property-pages'
export const dynamic = 'force-dynamic'
export default async function Home() {
  return <><Header/><HomePage/></>
}
