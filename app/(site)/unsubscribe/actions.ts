'use server'

import { ensureSeeded, getDb } from '@/lib/db'
import { nowIso } from '@/lib/format'

export type UnsubscribeResult =
  | { ok: true; email: string }
  | { ok: false; error: string }

function maskEmail(email: string) {
  const [local, domain] = email.split('@')
  if (!domain) return email
  const visible = local.slice(0, 2)
  return `${visible}${'•'.repeat(Math.max(local.length - visible.length, 2))}@${domain}`
}

export async function unsubscribeByToken(token: string): Promise<UnsubscribeResult> {
  if (typeof token !== 'string' || token.length < 16 || token.length > 128) {
    return { ok: false, error: 'This unsubscribe link is not valid.' }
  }
  await ensureSeeded()
  const subscribers = getDb().collection('subscriber')
  const subscriber = await subscribers.findOne({ unsubscribeToken: token })
  if (!subscriber) {
    return { ok: false, error: 'This unsubscribe link has already been used or is not valid.' }
  }
  const email = String(subscriber.email ?? '')
  if (subscriber.active !== false) {
    await subscribers.updateOne(
      { _id: subscriber._id },
      { $set: { active: false, updatedAt: nowIso() } },
    )
  }
  return { ok: true, email: maskEmail(email) }
}
