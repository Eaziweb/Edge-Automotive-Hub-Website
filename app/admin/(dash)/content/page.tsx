import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getSettings } from '@/lib/data'
import { ContentManager } from '@/components/admin/managers/ContentManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Site content' }

export default async function AdminContentPage() {
  await requireUser('content')
  const settings = await getSettings()
  return <ContentManager initial={settings} />
}
