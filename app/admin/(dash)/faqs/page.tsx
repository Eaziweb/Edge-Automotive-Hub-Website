import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getFaqs } from '@/lib/data'
import { FaqsManager } from '@/components/admin/managers/FaqsManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'FAQs' }

export default async function AdminFaqsPage() {
  await requireUser('faqs')
  const faqs = await getFaqs({ all: true })
  return <FaqsManager initial={faqs} />
}
