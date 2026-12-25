import type { Metadata } from 'next'
import { requireSuperadmin } from '@/lib/session'
import { getAdmins } from '@/lib/data'
import { TeamManager } from '@/components/admin/managers/TeamManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Team & access' }

export default async function AdminSuperadminPage() {
  const user = await requireSuperadmin()
  const admins = await getAdmins()
  return <TeamManager admins={admins} currentUserId={user.id} />
}
