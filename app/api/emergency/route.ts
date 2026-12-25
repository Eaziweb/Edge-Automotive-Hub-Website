import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { uniqueReferenceCode } from '@/lib/codes'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { sendMail } from '@/lib/email'
import { nowIso } from '@/lib/format'
import { rateLimit } from '@/lib/rate-limit'
import { emergencyInputSchema, flattenIssues } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limit = rateLimit(`emergency:${clientIp(request)}`, 10)
  if (!limit.ok) {
    return apiError(
      'Several requests came from this connection. If this is an emergency, call the roadside line now.',
      429,
    )
  }

  const parsed = emergencyInputSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, {
      fields: flattenIssues(parsed.error),
    })
  }
  const input = parsed.data

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()
  const emergencies = db.collection('emergency')

  const code = await uniqueReferenceCode('RS', async (candidate) => {
    const hit = await emergencies.findOne({ code: candidate }, { projection: { _id: 1 } })
    return Boolean(hit)
  })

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

  const coords =
    input.lat !== null && input.lat !== undefined && input.lng !== null && input.lng !== undefined
      ? `Coordinates: ${input.lat.toFixed(5)}, ${input.lng.toFixed(5)} — https://maps.google.com/?q=${input.lat},${input.lng}`
      : ''

  if (settings.email) {
    await Promise.allSettled([
      sendMail({
        to: settings.email,
        subject: `ROADSIDE ${code} — ${input.assistance} — ${input.name}`,
        text: [
          `Emergency request: ${code}`,
          `Name: ${input.name} · Phone: ${input.phone}`,
          `Location: ${input.location}`,
          coords,
          `Vehicle: ${input.vehicle || '—'}`,
          `Assistance: ${input.assistance}`,
          '',
          input.description || 'No extra details.',
        ]
          .filter(Boolean)
          .join('\n'),
      }),
    ])
  }

  return apiOk({ code, dispatcherPhone: settings.emergencyPhone }, 201)
}
