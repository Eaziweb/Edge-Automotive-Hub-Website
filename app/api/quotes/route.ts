import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { uniqueReferenceCode } from '@/lib/codes'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, sendMail } from '@/lib/email'
import { nowIso } from '@/lib/format'
import { notifyByEmail } from '@/lib/notify'
import { rateLimit } from '@/lib/rate-limit'
import { getAccountUser } from '@/lib/session'
import { flattenIssues, quoteInputSchema } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limit = rateLimit(`quote:${clientIp(request)}`, 8)
  if (!limit.ok) return apiError('Too many requests. Please wait a few minutes or call the workshop.', 429)

  const parsed = quoteInputSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, {
      fields: flattenIssues(parsed.error),
    })
  }
  const input = parsed.data

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()

  let serviceTitle = 'Not sure yet'
  if (input.serviceId) {
    const service = await db.collection('service').findOne({ _id: input.serviceId as never })
    if (service && service.active !== false) serviceTitle = String(service.title ?? serviceTitle)
  }

  const quotes = db.collection('quote')
  const code = await uniqueReferenceCode('QT', async (candidate) => {
    const hit = await quotes.findOne({ code: candidate }, { projection: { _id: 1 } })
    return Boolean(hit)
  })

  const now = nowIso()
  const account = await getAccountUser()
  const inbox = adminInbox(settings.email)
  const email = input.email.toLowerCase()
  await quotes.insertOne({
    _id: crypto.randomUUID() as never,
    code,
    userId: account?.id ?? '',
    name: input.name,
    email,
    phone: input.phone,
    vehicle: input.vehicle,
    serviceId: input.serviceId || '',
    serviceTitle,
    description: input.description,
    photos: input.photos,
    status: 'new',
    estimate: '',
    estimateNotes: '',
    createdAt: now,
    updatedAt: now,
  })

  await Promise.allSettled([
    sendMail({
      to: inbox,
      replyTo: email,
      subject: `New quote request ${code} — ${input.name}`,
      text: [
        `Quote request: ${code}`,
        `Customer: ${input.name} · ${input.phone} · ${email}`,
        `Vehicle: ${input.vehicle}`,
        `Service: ${serviceTitle}`,
        `Photos: ${input.photos.length}`,
        '',
        input.description,
        ...(input.photos.length ? ['', ...input.photos] : []),
      ].join('\n'),
    }),
    sendMail({
      to: email,
      replyTo: inbox,
      subject: `Quote request received — ${code}`,
      text: [
        `Hi ${input.name},`,
        '',
        `We have your quote request for the ${input.vehicle}. Reference: ${code}.`,
        `A technician will review the details${input.photos.length ? ' and photos' : ''} and send a fixed-price estimate in naira, usually the same working day.`,
        '',
        `If it is urgent, call ${settings.phone} or WhatsApp us on wa.me/${settings.whatsapp}.`,
        `Track this request any time at ${process.env.BETTER_AUTH_URL ?? ''}/account`,
        `${settings.brandName} · ${settings.address}`,
      ].join('\n'),
    }),
  ])

  await notifyByEmail(email, {
    userId: account?.id,
    title: `Quote request received — ${code}`,
    body: `We have your request for the ${input.vehicle}. A technician will send a fixed-price estimate in naira.`,
    href: '/account',
  })

  return apiOk({ code }, 201)
}
