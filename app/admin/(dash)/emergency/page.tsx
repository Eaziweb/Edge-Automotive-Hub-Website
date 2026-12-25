import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getEmergencyRequests } from '@/lib/data'
import { EmergencyManager } from '@/components/admin/managers/EmergencyManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Roadside requests' }

export default async function AdminEmergencyPage() {
  await requireUser('emergency')
  const requests = await getEmergencyRequests()
  return <EmergencyManager initial={requests} />
}
