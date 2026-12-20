import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name:'Avyan Residency PG & Hostel', short_name:'Avyan Residency', description:'Rooms, facilities and visits at Avyan Residency.',
    start_url:'/', scope:'/', display:'standalone', background_color:'#f9f3eb', theme_color:'#a64427',
    icons:[192,512].map(size => ({ src:'/icons/' + size, sizes:size + 'x' + size, type:'image/png', purpose:'any' })),
  }
}
