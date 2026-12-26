import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { emailConfigured } from '@/lib/email'
import { NewsletterManager, type CampaignRow, type SubscriberRow } from '@/components/admin/managers/NewsletterManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Newsletter' }

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === 'string' ? value : ''
}

export default async function AdminSubscribersPage() {
  const user = await requireUser('subscribers')
  await ensureSeeded()
  const db = getDb()
  const [subscriberDocs, campaignDocs, settings] = await Promise.all([
    db.collection('subscriber').find({}).sort({ createdAt: -1 }).limit(5000).toArray(),
    db.collection('newsletterCampaign').find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    getSettings(),
  ])

  const subscribers: SubscriberRow[] = subscriberDocs.map((doc) => ({
    id: String(doc._id),
    name: String(doc.name ?? ''),
    email: String(doc.email ?? ''),
    source: String(doc.source ?? 'homepage'),
    active: doc.active !== false,
    createdAt: iso(doc.createdAt),
  }))

  const campaigns: CampaignRow[] = campaignDocs.map((doc) => {
    const recipients = Array.isArray(doc.recipients)
      ? (doc.recipients as { status?: string }[])
      : []
    return {
      id: String(doc._id),
      subject: String(doc.subject ?? ''),
      preview: String(doc.preview ?? ''),
      body: String(doc.body ?? ''),
      status: doc.status === 'sent' ? 'sent' : doc.status === 'sending' ? 'sending' : 'draft',
      total: recipients.length,
      sent: recipients.filter((recipient) => recipient.status === 'sent').length,
      failed: recipients.filter((recipient) => recipient.status === 'failed').length,
      pending: recipients.filter((recipient) => recipient.status === 'pending').length,
      createdAt: iso(doc.createdAt),
      sentAt: doc.sentAt ? iso(doc.sentAt) : null,
      createdBy: String(doc.createdBy ?? ''),
    }
  })

  return (
    <NewsletterManager
      initialSubscribers={subscribers}
      initialCampaigns={campaigns}
      initialContent={settings.newsletter}
      emailReady={emailConfigured()}
      adminEmail={user.email}
      brandName={settings.brandName}
      phone={settings.phone}
    />
  )
}
