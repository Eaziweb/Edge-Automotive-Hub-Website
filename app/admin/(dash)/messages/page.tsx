import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getMessages } from '@/lib/data'
import { MessagesManager } from '@/components/admin/managers/MessagesManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Messages' }

export default async function AdminMessagesPage() {
  await requireUser('messages')
  const messages = await getMessages()
  return <MessagesManager initial={messages} />
}
