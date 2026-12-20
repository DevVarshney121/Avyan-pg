export type ContentKind = 'room' | 'plan' | 'terms' | 'facility' | 'media' | 'section' | 'form' | 'settings' | 'contact' | 'faq'
export type Content = {
  id: string
  kind: ContentKind
  slug: string
  data: Record<string, string | number | boolean | string[] | FormField[]>
  position: number
  published: boolean
  version: number
}
export type FormField = { key: string; label: string; type: 'text' | 'tel' | 'date' | 'textarea' | 'plan' | 'email'; required: boolean }
export const facilities = ['3 meals a day', 'AC', 'Geyser', 'Almirah', 'Study table', 'CCTV cameras', 'Parking', 'College service']
export const defaultFields: FormField[] = [
  { key: 'name', label: 'Full name', type: 'text', required: true },
  { key: 'phone', label: 'Mobile number', type: 'tel', required: true },
  { key: 'plan', label: 'Rent plan', type: 'plan', required: true },
  { key: 'date', label: 'Move-in date', type: 'date', required: false },
  { key: 'message', label: 'Message', type: 'textarea', required: false },
]
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const photoOrder = [1,11,6,10,3,12,4,13,15,2,5,9,14,7,8]
const item = (kind: ContentKind, slug: string, data: Content['data'], position: number): Content =>
  ({ id: slug, kind, slug, data, position, published: true, version: 1 })
export const initialContent: Content[] = [
  item('settings', 'property', { name: 'Avyan Residency', category: 'PG & Hostel', install: true }, 0),
  item('contact', 'location', { address: 'House 27, G Block, Alpha 2', city: 'Greater Noida, UP 201310', pin: '28.4780216217041,77.51664733886719', phone: '7088565919', secondPhone: '9719946669' }, 0),
  item('room', 'double-sharing', { name: 'Double sharing', description: 'Two people per room', plan: 'double-monthly', cover: '/media/photo-01.jpeg' }, 0),
  item('room', 'triple-sharing', { name: 'Triple sharing', description: '3-sharing available', plan: 'triple-monthly', cover: '' }, 1),
  item('plan', 'double-monthly', { name: 'Double sharing', room: 'double-sharing', cycle: 'monthly', min: 15000, max: 16000, inclusions: 'All other facilities included' }, 0),
  item('plan', 'triple-monthly', { name: 'Triple sharing', room: 'triple-sharing', cycle: 'monthly', min: 13500, max: 14000, inclusions: 'All other facilities included' }, 1),
  item('plan', 'double-yearly', { name: 'Double sharing', room: 'double-sharing', cycle: 'yearly', min: 180000, max: 180000, inclusions: 'All facilities, electricity and services included' }, 2),
  item('terms', 'charges', { moveIn: '1 month’s rent + 1 month’s security', electricity: 'Charged separately', monthly: 'All included', yearly: 'All facilities, electricity and services' }, 0),
  ...facilities.map((name, i) => item('facility', slugify(name), { name }, i)),
  ...Array.from({ length: 15 }, (_, i) => item('media', 'photo-' + String(i + 1).padStart(2, '0'), {
    name: 'Photo ' + (i + 1), type: 'photo', url: '/media/photo-' + String(i + 1).padStart(2, '0') + '.jpeg', destination: 'gallery', caption: '',
  }, photoOrder.indexOf(i + 1))),
  ...Array.from({ length: 8 }, (_, i) => item('media', 'video-' + String(i + 1).padStart(2, '0'), {
    name: 'Video ' + (i + 1), type: 'video', url: '/media/video-' + String(i + 1).padStart(2, '0') + '.mp4',
    poster: '/media/video-' + String(i + 1).padStart(2, '0') + '.webp', destination: 'gallery', caption: '',
  }, i + 15)),
  ...[
    ['home-banner', 'Alpha 2, Greater Noida', 'House 27, G Block, Alpha 2'],
    ['rooms', 'Room listings', 'Double and triple sharing available.'],
    ['plans', 'Rent plans', 'Monthly and yearly hostel plans.'],
    ['gallery', 'Photo & video gallery', 'Inside the PG'],
    ['facilities', 'Facilities', 'Included facilities'],
    ['about', 'About our PG', 'Our PG & hostel is in G Block, Alpha 2.'],
    ['location', 'Location & contact', 'House 27, G Block, Alpha 2'],
    ['faq', 'Common questions', 'Rent, facilities and visits'],
    ['forms', 'Enquiry & visit forms', 'Room enquiries and visit requests'],
  ].map(([slug, name, text], i) => item('section', slug, { name, text }, i)),
  ...[
    ['rent', 'How much is monthly rent?', 'Double sharing ₹15,000–16,000. Triple sharing ₹13,500–14,000.'],
    ['charges', 'What else will I pay?', 'Monthly: one month’s security, power extra. Yearly: electricity and services included.'],
    ['visit', 'Can I see the room first?', 'Choose a date and send a visit request. Wait for confirmation before travelling.'],
    ['location', 'Where is the PG?', 'House 27, G Block, Alpha 2, Greater Noida, UP 201310'],
  ].map(([slug, name, text], i) => item('faq', slug, { name, text }, i)),
  item('form', 'enquiry', { name: 'Room enquiry', fields: defaultFields }, 0),
  item('form', 'visit', { name: 'Visit request', fields: defaultFields.map(f => f.key === 'date' ? { ...f, label: 'Preferred visit date', required: true } : f) }, 1),
]
export function str(item: Content | undefined, key: string, fallback = '') {
  const v = item?.data[key]
  return typeof v === 'string' ? v : fallback
}
export function price(item?: Content, withCycle = true) {
  if (!item) return ''
  const min = Number(item.data.min), max = Number(item.data.max)
  const format = (v: number) => v.toLocaleString('en-IN')
  return '₹' + format(min) + (max > min ? '–' + format(max) : '') +
    (withCycle ? ' / ' + str(item, 'cycle', 'monthly').replace('monthly', 'month').replace('yearly', 'year') : '')
}
