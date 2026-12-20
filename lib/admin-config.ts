import type { ContentKind } from './property-data'
export const adminSections = [
  ['Overview','/admin','home'], ['Rooms','/admin/rooms','bed'], ['Rent plans','/admin/plans','bed'],
  ['Facilities','/admin/facilities','home'], ['Photos & videos','/admin/media','image'],
  ['Enquiries','/admin/enquiries','chat'], ['Visits','/admin/visits','chat'],
  ['Visitors','/admin/visitors','chart'], ['Users','/admin/users','user'],
  ['Website','/admin/sections','home'], ['Forms','/admin/forms','chat'],
  ['Contact','/admin/contact','pin'], ['Settings','/admin/settings','dots'],
]
export const sectionKinds: Record<string, ContentKind> = {
  rooms:'room', plans:'plan', facilities:'facility', media:'media', sections:'section', forms:'form',
  contact:'contact', settings:'settings', faq:'faq',
}
export type FieldSpec = { key: string; label: string; type?: 'text'|'textarea'|'number'|'select'; options?: string[]; required?: boolean }
export const editorFields: Record<ContentKind, FieldSpec[]> = {
  room: [{key:'name',label:'Room type',required:true},{key:'roomName',label:'Room name or number'},
    {key:'description',label:'Description',type:'textarea'},{key:'plan',label:'Rent plan',type:'select'},
    {key:'cover',label:'Room media',type:'select'}],
  plan: [{key:'name',label:'Plan name',required:true},{key:'room',label:'Room',type:'select',required:true},
    {key:'cycle',label:'Rent period',type:'select',options:['monthly','yearly'],required:true},
    {key:'min',label:'Minimum rent',type:'number',required:true},{key:'max',label:'Maximum rent',type:'number',required:true},
    {key:'inclusions',label:'Included services',type:'textarea'}],
  terms: [{key:'moveIn',label:'Move-in charges'},{key:'electricity',label:'Electricity'},
    {key:'monthly',label:'Monthly plan'},{key:'yearly',label:'Yearly plan'}],
  facility: [{key:'name',label:'Facility name',required:true}],
  media: [{key:'name',label:'Media name',required:true},{key:'type',label:'Media type',type:'select',options:['photo','video'],required:true},
    {key:'url',label:'Media URL',required:true},{key:'poster',label:'Video cover URL'},
    {key:'destination',label:'Destination',type:'select',options:['gallery','home','rooms']},{key:'caption',label:'Caption'}],
  section: [{key:'name',label:'Heading',required:true},{key:'text',label:'Text',type:'textarea'}],
  faq: [{key:'name',label:'Question',required:true},{key:'text',label:'Answer',type:'textarea',required:true}],
  form: [{key:'name',label:'Form name',required:true}],
  settings: [{key:'name',label:'Property name',required:true},{key:'category',label:'Property category'},
    {key:'logo',label:'Logo URL'}],
  contact: [{key:'address',label:'Address',required:true},{key:'city',label:'City and PIN',required:true},
    {key:'pin',label:'Google Maps pin'},{key:'phone',label:'Phone & WhatsApp',required:true},{key:'secondPhone',label:'Second phone'}],
}
export const sectionLabels: Record<string,string> = {
  rooms:'Rooms',plans:'Rent plans',facilities:'Facilities',media:'Photos & videos',sections:'Website sections',
  forms:'Forms',contact:'Location & contact',settings:'Property settings',faq:'FAQ',
}
