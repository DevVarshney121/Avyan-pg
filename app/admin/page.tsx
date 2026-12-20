import { AdminShell } from '@/components/admin-shell'
import { Overview } from '@/components/admin-pages'
export const dynamic = 'force-dynamic'
export default function AdminPage() { return <AdminShell><Overview/></AdminShell> }
