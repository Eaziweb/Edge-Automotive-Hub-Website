import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getVehicles } from '@/lib/data'
import { VehiclesManager } from '@/components/admin/managers/VehiclesManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Vehicles' }

export default async function AdminVehiclesPage() {
  await requireUser('vehicles')
  const vehicles = await getVehicles({ includeInactive: true })
  return <VehiclesManager initial={vehicles} />
}
