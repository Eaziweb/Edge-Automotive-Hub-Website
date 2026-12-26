import crypto from 'node:crypto'
import { getDb } from './db'

export interface NotifyInput {
  userId?: string
  email?: string
  title: string
  body: string
  href?: string
}

// Stores an in-app notification for a signed-in customer. Deliveries that have
// no matching account (guests) are skipped — guests still get email/WhatsApp.
export async function notifyCustomer(input: NotifyInput) {
  const email = (input.email || '').trim().toLowerCase()
  if (!input.userId && !email) return
  try {
    await getDb()
      .collection('notification')
      .insertOne({
        _id: crypto.randomUUID() as never,
        userId: input.userId || '',
        email,
        title: input.title,
        body: input.body,
        href: input.href || '/account',
        read: false,
        createdAt: new Date().toISOString(),
      })
  } catch (error) {
    console.warn('[edge] Could not store notification:', error instanceof Error ? error.message : error)
  }
}

export async function notifyByEmail(email: string | undefined, input: NotifyInput) {
  const clean = (email || '').trim().toLowerCase()
  if (!clean) return
  try {
    const user = await getDb().collection('user').findOne({ email: clean }, { projection: { _id: 1 } })
    await notifyCustomer({
      ...input,
      email: clean,
      userId: user ? String(user._id) : undefined,
    })
  } catch (error) {
    console.warn('[edge] Could not notify customer:', error instanceof Error ? error.message : error)
  }
}
