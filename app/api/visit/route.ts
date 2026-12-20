import { createClient, supabaseConfigured } from '@/lib/supabase/server'
export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) return new Response(null,{status:403})
  if (!supabaseConfigured()) return new Response(null,{status:503})
  try {
    const body = await request.json() as { page?:string; session?:boolean }
    const pages = ['Home','Rooms','Facilities','Gallery','Location','About','Plans','FAQ','Forms']
    if (!body.page || !pages.includes(body.page)) return new Response(null,{status:400})
    const db = await createClient()
    if (body.session) {
      const { error } = await db.rpc('record_property_visit')
      if (error) return new Response(null,{status:503})
    }
    const { error } = await db.rpc('record_property_page_view',{p_page:body.page})
    return new Response(null,{status:error ? 503 : 204})
  } catch { return new Response(null,{status:503}) }
}
