import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAccountUser } from '@/lib/session'
import { ensureSeeded, getDb } from '@/lib/db'
import { AccountDashboard, type AccountData } from '@/components/site/AccountDashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My garage',
  robots: { index: false, follow: false },
}

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === 'string' ? value : ''
}

export default async function AccountPage() {
  const account = await getAccountUser()
  if (!account) redirect('/account/login')

  await ensureSeeded()
  const db = getDb()
  const email = account.email.toLowerCase()

  const [appointmentDocs, quoteDocs, vehicleDocs, notificationDocs, userDoc] = await Promise.all([
    db
      .collection('appointment')
      .find({ $or: [{ userId: account.id }, { email }] })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    db
      .collection('quote')
      .find({ $or: [{ userId: account.id }, { email }] })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    db
      .collection('customerVehicle')
      .find({ userId: account.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray(),
    db
      .collection('notification')
      .find({ $or: [{ userId: account.id }, { email }] })
      .sort({ createdAt: -1 })
      .limit(40)
      .toArray(),
    db.collection('user').findOne({ _id: account.id as never }),
  ])

  const data: AccountData = {
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
      phone: String(userDoc?.phone ?? ''),
    },
    appointments: appointmentDocs.map((doc) => ({
      id: String(doc._id),
      code: String(doc.code ?? ''),
      serviceTitle: String(doc.serviceTitle ?? 'Service'),
      date: String(doc.date ?? ''),
      time: String(doc.time ?? ''),
      vehicle: [doc.vehicleYear, doc.vehicleMake, doc.vehicleModel].filter(Boolean).join(' '),
      notes: String(doc.notes ?? ''),
      status: String(doc.status ?? 'pending'),
      createdAt: iso(doc.createdAt),
    })),
    quotes: quoteDocs.map((doc) => ({
      id: String(doc._id),
      code: String(doc.code ?? ''),
      vehicle: String(doc.vehicle ?? ''),
      serviceTitle: String(doc.serviceTitle ?? ''),
      status: String(doc.status ?? 'new'),
      estimate: String(doc.estimate ?? ''),
      estimateNotes: String(doc.estimateNotes ?? ''),
      createdAt: iso(doc.createdAt),
    })),
    vehicles: vehicleDocs.map((doc) => ({
      id: String(doc._id),
      make: String(doc.make ?? ''),
      model: String(doc.model ?? ''),
      year: String(doc.year ?? ''),
      plate: String(doc.plate ?? ''),
      notes: String(doc.notes ?? ''),
    })),
    notifications: notificationDocs.map((doc) => ({
      id: String(doc._id),
      title: String(doc.title ?? ''),
      body: String(doc.body ?? ''),
      href: String(doc.href ?? ''),
      read: doc.read === true,
      createdAt: iso(doc.createdAt),
    })),
  }

  return (
    <section className="section acct-section-wrap">
      <AccountDashboard data={data} />
    </section>
  )
}
