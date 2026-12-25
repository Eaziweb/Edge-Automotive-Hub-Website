import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { uniqueReferenceCode } from '@/lib/codes'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { sendMail } from '@/lib/email'
import { nowIso } from '@/lib/format'
import { rateLimit } from '@/lib/rate-limit'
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
  await quotes.insertOne({
    _id: crypto.randomUUID() as never,
    code,
    name: input.name,
    email: input.email.toLowerCase(),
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
    settings.email
      ? sendMail({
          to: settings.email,
          subject: `New quote request ${code} — ${input.name}`,
          text: [
            `Quote request: ${code}`,
            `Customer: ${input.name} · ${input.phone} · ${input.email}`,
            `Vehicle: ${input.vehicle}`,
            `Service: ${serviceTitle}`,
            `Photos: ${input.photos.length}`,
            '',
            input.description,
          ].join('\n'),
        })
      : Promise.resolve(false),
    sendMail({
      to: input.email,
      subject: `Quote request received — ${code}`,
      text: [
        `Hi ${input.name},`,
        '',
        `We have your quote request for the ${input.vehicle}. Reference: ${code}.`,
        `A technician will review the details${input.photos.length ? ' and photos' : ''} and send a fixed-price estimate, usually the same working day.`,
        '',
        `If it is urgent, call ${settings.phone}.`,
        `${settings.brandName} · ${settings.address}`,
      ].join('\n'),
    }),
  ])

  return apiOk({ code }, 201)
}
