import type { SVGProps } from 'react'

const paths: Record<string, React.ReactNode> = {
  chat: <><path d="M5 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 3v-3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><path d="M7 11h10"/></>,
  chart: <><path d="M5 20V11m7 9V4m7 16v-6"/></>,
  dots: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  home: <><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z" /></>,
  bed: <><path d="M3 18V6m0 9h18v4m-18-7h4V8H3m4 1h9a5 5 0 0 1 5 5v1" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 3-4 6 6"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  meal: <><path d="M3 13h18c0 5-4 7-9 7s-9-2-9-7ZM8 10c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7"/></>,
  ac: <><rect x="3" y="4" width="18" height="9" rx="2"/><path d="M6 10h12m-12 6-2 4m7-4-2 4m7-4-2 4"/></>,
  geyser: <><rect x="6" y="3" width="12" height="16" rx="5"/><circle cx="12" cy="13" r="1.5"/><path d="M9 19v3m6-3v3"/></>,
  wardrobe: <><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18m-3-10v3m6-3v3"/></>,
  desk: <><path d="M3 7h18v4H3zm3 4v10m12-10v10m-9-5h6"/></>,
  camera: <><path d="m4 11 14-6 3 7-14 5zm4 5-3 4H2m15-7 3 4"/></>,
  parking: <><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></>,
  college: <><path d="m2 9 10-5 10 5-10 5zm4 3v5l6 3 6-3v-5m4-3v7"/></>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  back: <path d="m15 5-7 7 7 7"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  grid: <><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="14" y="3" width="7" height="8" rx="1"/><rect x="3" y="14" width="8" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1"/></>,
}
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: string }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name] || paths.list}</svg>
}
export const facilityIcons = ['meal', 'ac', 'geyser', 'wardrobe', 'desk', 'camera', 'parking', 'college']
export function facilityIcon(slug: string) {
  const icons: Record<string,string> = {
    '3-meals-a-day':'meal', ac:'ac', geyser:'geyser', almirah:'wardrobe',
    'study-table':'desk', 'cctv-cameras':'camera', parking:'parking', 'college-service':'college',
  }
  return icons[slug] || 'home'
}
