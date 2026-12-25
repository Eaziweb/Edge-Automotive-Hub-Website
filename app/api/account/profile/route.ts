import { apiError, apiOk, readJson } from '@/lib/api'
import { ensureSeeded, getDb } from '@/lib/db'
import { nowIso } from '@/lib/format'
import { getAccountUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

const PHONE_PATTERN = /^[+()\-.\s0-9]{7,22}$/

export async function PATCH(request: Request) {
  const user = await getAccountUser()
  if (!user) return apiError('Sign in to update your profile.', 401)

  const body = (await readJson(request)) as Record<string, unknown>
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const fields: Record<string, string> = {}
  if (name.length < 2 || name.length > 80) fields.name = 'Enter your full name.'
  if (phone && !PHONE_PATTERN.test(phone)) fields.phone = 'Enter a valid phone number.'
  if (Object.keys(fields).length > 0) {
    return apiError('Please check the highlighted fields.', 400, { fields })
  }

  await ensureSeeded()
  await getDb()
    .collection('user')
    .updateOne({ _id: user.id as never }, { $set: { name, phone, updatedAt: nowIso() } })
  return apiOk({ name, phone })
}
