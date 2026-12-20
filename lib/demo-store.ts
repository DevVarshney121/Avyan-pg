import { initialContent, type Content } from './property-data'

export type DemoRequest = {id:string;type:string;name:string;phone:string;status:string;note:string;created_at:string;answers:Record<string,string>}
export type DemoData = {content:Content[]; requests:DemoRequest[]; profile:{name:string;email:string}}
const key = 'avyan-demo-data-v1'
export function readDemo(): DemoData {
  const empty = {content:structuredClone(initialContent),requests:[],profile:{name:'Demo user',email:''}}
  if (typeof window === 'undefined') return empty
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null') as DemoData | null
    return saved && Array.isArray(saved.content) && Array.isArray(saved.requests) && saved.profile ? saved : empty
  } catch { return empty }
}
export function writeDemo(data:DemoData) {
  localStorage.setItem(key,JSON.stringify(data))
}
export function demoRole() { return typeof window === 'undefined' ? '' : sessionStorage.getItem('avyan-demo-role') || '' }
