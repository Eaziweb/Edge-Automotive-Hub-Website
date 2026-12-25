import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { ensureSeeded, getDb } from '@/lib/db'
import { SubscribersManager, type SubscriberRow } from '@/components/admin/managers/SubscribersManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Newsletter' }

export default async function AdminSubscribersPage() {
  await requireUser('subscribers')
  await ensureSeeded()
  const docs = await getDb().collection('subscriber').find({}).sort({ createdAt: -1 }).limit(1000).toArray()
  const subscribers: SubscriberRow[] = docs.map((doc) => ({
    id: String(doc._id),
    name: String(doc.name ?? ''),
    email: String(doc.email ?? ''),
    source: String(doc.source ?? 'homepage'),
    active: doc.active !== false,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt ?? ''),
  }))
  return <SubscribersManager initial={subscribers} />
}
