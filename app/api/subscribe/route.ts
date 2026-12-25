import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, sendMail } from '@/lib/email'
import { nowIso } from '@/lib/format'
import { rateLimit } from '@/lib/rate-limit'
import { flattenIssues, subscriberInputSchema } from '@/lib/validation'

export const dynamic = 'force-dynamic'
export async function POST(request: Request) {
  const limit = rateLimit(`subscribe:${clientIp(request)}`, 6, 10 * 60 * 1000)
  if (!limit.ok) return apiError('Too many requests. Please try again in a few minutes.', 429)

  const parsed = subscriberInputSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, { fields: flattenIssues(parsed.error) })
  }
  const input = parsed.data
  const email = input.email.toLowerCase()

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()
  const subscribers = db.collection('subscriber')
  const existing = await subscribers.findOne({ email })

  if (existing) {
    if (existing.active === false) {
      await subscribers.updateOne(
        { _id: existing._id },
        { $set: { active: true, name: input.name, updatedAt: nowIso() } },
      )
    }
    return apiOk({ already: true })
  }

  await subscribers.insertOne({
    _id: crypto.randomUUID() as never,
    name: input.name,
    email,
    source: 'homepage',
    active: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  })

  await Promise.allSettled([
    sendMail({
      to: email,
      replyTo: adminInbox(settings.email),
      subject: `Welcome to the ${settings.brandName} owner's list`,
      text: [
        `Hi ${input.name},`,
        '',
        `Thanks for subscribing to ${settings.brandName}. You'll get occasional maintenance tips, promotions and service announcements — never spam.`,
        '',
        `While you're here: book a service any time at ${process.env.BETTER_AUTH_URL ?? ''}/book or request a quote at ${process.env.BETTER_AUTH_URL ?? ''}/quote.`,
        '',
        `${settings.brandName} · ${settings.address} · ${settings.phone}`,
      ].join('\n'),
    }),
    sendMail({
      to: adminInbox(settings.email),
      subject: `New newsletter subscriber — ${input.name}`,
      text: `New subscriber: ${input.name} <${email}>`,
    }),
  ])

  return apiOk({ already: false }, 201)
}
