import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getAppointments } from '@/lib/data'
import { AppointmentsManager } from '@/components/admin/managers/AppointmentsManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Appointments' }

export default async function AdminAppointmentsPage() {
  await requireUser('appointments')
  const appointments = await getAppointments()
  return <AppointmentsManager initial={appointments} />
}
