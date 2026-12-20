import { ImageResponse } from 'next/og'
export async function GET(_: Request, { params }: { params:Promise<{size:string}> }) {
  const size = Number((await params).size)
  if (size !== 192 && size !== 512) return new Response('Not found',{status:404})
  return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',
    background:'#a64427',color:'#fff9f1',fontSize:size * .58,fontWeight:700}}>A</div>,{width:size,height:size})
}
