'use client'
import { useActionState } from 'react'
import { AdminLink as Link } from './admin-link'
import { savePrices } from '@/app/admin/actions'
import { price, str, type Content } from '@/lib/property-data'
export function PlanPrices({ plans, cycle }: { plans:Content[]; cycle?:string }) {
  const [state, action, pending] = useActionState(savePrices,{})
  return <form action={action} className={'admin-editor plan-price-editor ' + (cycle ? '' : 'mobile-plans-editor')}>
    <input type="hidden" name="versions" value={JSON.stringify(plans.map(p => ({slug:p.slug,version:p.version})))}/>
    {plans.map(p => <label key={p.slug}>{str(p,'name')}{!cycle && ' / ' + str(p,'cycle')}
      <input name={'price-' + p.slug} defaultValue={price(p,false)} required/></label>)}
    {!cycle && <div className="link-cards"><Link href="/admin/plans/terms"><div><strong>Monthly terms</strong><small>Security and electricity</small></div></Link>
      <Link href="/admin/plans/terms"><div><strong>Yearly terms</strong><small>Electricity and services included</small></div></Link></div>}
    {state.error && <p className="error" role="alert">{state.error}</p>}
    {state.message && <p className="notice" role="status">{state.message}</p>}
    <div className="editor-actions"><button className="pill primary" disabled={pending}>Save prices</button>
      <Link className="pill" href={cycle ? '/admin/plans' : '/admin/plans/new'}>{cycle ? 'Cancel' : 'Add plan'}</Link></div>
  </form>
}
