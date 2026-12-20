import { DemoWorkspace } from '@/components/demo-workspace'
export const dynamic = 'force-dynamic'
export default async function DemoPage({params}:{params:Promise<{path?:string[]}>}) {
  return <DemoWorkspace path={(await params).path || []}/>
}
