import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getServices } from '@/lib/data'
import { ServicesManager } from '@/components/admin/managers/ServicesManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Services' }

export default async function AdminServicesPage() {
  await requireUser('services')
  const services = await getServices({ includeInactive: true })
  return <ServicesManager initial={services} />
}
