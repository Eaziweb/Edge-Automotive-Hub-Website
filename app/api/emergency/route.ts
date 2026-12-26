import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { uniqueReferenceCode } from '@/lib/codes'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, sendMail } from '@/lib/email'
import { nowIso, telLink } from '@/lib/format'
import { rateLimit } from '@/lib/rate-limit'
import { emergencyInputSchema, flattenIssues } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limit = rateLimit(`emergency:${clientIp(request)}`, 10)
  if (!limit.ok) {
    return apiError('Several requests came from this connection. If this is an emergency, call the roadside line now.', 429)
  }

  const parsed = emergencyInputSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, { fields: flattenIssues(parsed.error) })
  }
  const input = parsed.data

  await ensureSeeded()
  const settings = await getSettings()
  const emergencies = getDb().collection('emergency')
  const code = await uniqueReferenceCode('RS', async (candidate) =>
    Boolean(await emergencies.findOne({ code: candidate }, { projection: { _id: 1 } })),
  )

  const now = nowIso()
  await emergencies.insertOne({
    _id: crypto.randomUUID() as never,
    code,
    name: input.name,
    phone: input.phone,
    location: input.location,
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    vehicle: input.vehicle,
    assistance: input.assistance,
    description: input.description,
    status: 'new',
    createdAt: now,
    updatedAt: now,
  })

  const map =
    input.lat != null && input.lng != null
      ? `Map: https://maps.google.com/?q=${input.lat},${input.lng}`
      : ''

  // The request is already saved, so a mail failure must not fail it.
  try {
    const sent = await sendMail({
      to: adminInbox(settings.email),
      subject: `URGENT ROADSIDE ${code} — ${input.assistance} — ${input.name}`,
      text: [
        `Emergency request: ${code}`,
        `Name: ${input.name}`,
        `Phone: ${input.phone}`,
        `Call: ${telLink(input.phone)}`,
        `Location: ${input.location}`,
        map,
        `Vehicle: ${input.vehicle || '—'}`,
        `Assistance: ${input.assistance}`,
        '',
        input.description || 'No extra details.',
      ].join('\n'),
    })
    if (!sent) console.error(`[edge] Roadside email not sent for ${code}`)
  } catch (error) {
    console.error(`[edge] Roadside email failed for ${code}:`, error)
  }

  return apiOk({ code, dispatcherPhone: settings.emergencyPhone }, 201)
}
