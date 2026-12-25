import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getQuotes } from '@/lib/data'
import { QuotesManager } from '@/components/admin/managers/QuotesManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Quote requests' }

export default async function AdminQuotesPage() {
  await requireUser('quotes')
  const quotes = await getQuotes()
  return <QuotesManager initial={quotes} />
}
