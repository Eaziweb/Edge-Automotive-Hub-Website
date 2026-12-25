import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { sendMail } from '@/lib/email'
import { nowIso } from '@/lib/format'
import { rateLimit } from '@/lib/rate-limit'
import { flattenIssues, messageInputSchema } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limit = rateLimit(`message:${clientIp(request)}`, 6)
  if (!limit.ok) return apiError('Too many messages in a short time. Please try again later.', 429)

  const parsed = messageInputSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, {
      fields: flattenIssues(parsed.error),
    })
  }
  const input = parsed.data

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()

  await db.collection('message').insertOne({
    _id: crypto.randomUUID() as never,
    name: input.name,
    email: input.email.toLowerCase(),
    phone: input.phone,
    subject: input.subject,
    message: input.message,
    read: false,
    createdAt: nowIso(),
  })

  if (settings.email) {
    await Promise.allSettled([
      sendMail({
        to: settings.email,
        subject: `Website message — ${input.subject}`,
        text: `From: ${input.name} · ${input.email}${input.phone ? ` · ${input.phone}` : ''}\n\n${input.message}`,
      }),
    ])
  }

  return apiOk({}, 201)
}
