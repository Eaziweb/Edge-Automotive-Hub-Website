import { requireUser } from '@/lib/session'
import { ensureSeeded, getDb } from '@/lib/db'
import { AdminShell } from '@/components/admin/AdminShell'
import { SessionKeepAlive } from '@/components/admin/SessionKeepAlive'

export const dynamic = 'force-dynamic'

export default async function AdminDashLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()
  await ensureSeeded()
  const db = getDb()

  const [pendingAppointments, newQuotes, newEmergency, unreadMessages] =
    await Promise.all([
      db.collection('appointment').countDocuments({ status: 'pending' }),
      db.collection('quote').countDocuments({ status: 'new' }),
      db.collection('emergency').countDocuments({ status: 'new' }),
      db.collection('message').countDocuments({ read: { $ne: true } }),
    ])

  return (
    <AdminShell
      user={user}
      counts={{
        appointments: pendingAppointments,
        quotes: newQuotes,
        emergency: newEmergency,
        messages: unreadMessages,
      }}
    >
      <SessionKeepAlive />
      {children}
    </AdminShell>
  )
}
