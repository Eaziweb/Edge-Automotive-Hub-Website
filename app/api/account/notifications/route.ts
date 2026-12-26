import { apiError, apiOk } from '@/lib/api'
import { ensureSeeded, getDb } from '@/lib/db'
import { getAccountUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST() {
  const user = await getAccountUser()
  if (!user) return apiError('Sign in to manage notifications.', 401)
  await ensureSeeded()
  const email = user.email.toLowerCase()
  await getDb()
    .collection('notification')
    .updateMany({ $or: [{ userId: user.id }, { email }], read: { $ne: true } }, { $set: { read: true } })
  return apiOk({})
}
