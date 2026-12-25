import crypto from 'node:crypto'
import { apiError, apiOk, clientIp, readJson } from '@/lib/api'
import { uniqueReferenceCode } from '@/lib/codes'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, sendMail } from '@/lib/email'
import { formatBookingDate, formatTimeLabel, nowIso, telLink, whatsappLink } from '@/lib/format'
import { notifyByEmail } from '@/lib/notify'
import { rateLimit } from '@/lib/rate-limit'
import { getAccountUser } from '@/lib/session'
import { generateSlots, isOpenDay, parseDateStr, slotsForDate, todayStr } from '@/lib/slots'
import { appointmentInputSchema, flattenIssues } from '@/lib/validation'

export const dynamic = 'force-dynamic'
export async function POST(request: Request) {
  const limit = rateLimit(`appointment:${clientIp(request)}`, 8)
  if (!limit.ok) return apiError('Too many requests. Please wait a few minutes or call the workshop.', 429)

  const body = await readJson(request)
  const parsed = appointmentInputSchema.safeParse(body)
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, {
      fields: flattenIssues(parsed.error),
    })
  }
  const input = parsed.data

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()

  const service = await db.collection('service').findOne({ _id: input.serviceId as never })
  if (!service || service.active === false) {
    return apiError('That service is no longer available. Choose another from the list.', 400, {
      fields: { serviceId: 'Choose a service from the list.' },
    })
  }

  const date = parseDateStr(input.date)
  if (!date || input.date < todayStr()) {
    return apiError('Choose a date from today onward.', 400, { fields: { date: 'Choose a valid date.' } })
  }
  if (!isOpenDay(input.date, settings.booking)) {
    return apiError('The workshop is closed on that day. Pick another date.', 400, {
      fields: { date: 'Closed on this day.' },
    })
  }
  if (!generateSlots(settings.booking).includes(input.time)) {
    return apiError('That time is outside workshop hours. Pick another slot.', 400, {
      fields: { time: 'Choose an available time.' },
    })
  }

  const booked = await db
    .collection('appointment')
    .find(
      { date: input.date, time: input.time, status: { $nin: ['cancelled'] } },
      { projection: { _id: 1 } },
    )
    .toArray()

  const counts: Record<string, number> = { [input.time]: booked.length }
  const slot = slotsForDate(input.date, settings.booking, counts).find((item) => item.time === input.time)
  if (!slot || !slot.available) {
    return apiError('That slot was just taken. Please choose another time.', 409, {
      fields: { time: 'No longer available.' },
    })
  }

  const appointments = db.collection('appointment')
  const code = await uniqueReferenceCode('EA', async (candidate) => {
    const hit = await appointments.findOne({ code: candidate }, { projection: { _id: 1 } })
    return Boolean(hit)
  })

  const now = nowIso()
  const appointmentId = crypto.randomUUID()
  const serviceTitle = String(service.title ?? 'Service')
  const account = await getAccountUser()
  const email = input.email.toLowerCase()
  const vehicle = [input.vehicleYear, input.vehicleMake, input.vehicleModel].filter(Boolean).join(' ')

  await appointments.insertOne({
    _id: appointmentId as never,
    code,
    userId: account?.id ?? '',
    name: input.name,
    email,
    phone: input.phone,
    serviceId: input.serviceId,
    serviceTitle,
    vehicleMake: input.vehicleMake,
    vehicleModel: input.vehicleModel,
    vehicleYear: input.vehicleYear,
    date: input.date,
    time: input.time,
    notes: input.notes || '',
    status: 'pending',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  })

  // Re-count after insert to close the race between two concurrent bookings.
  const capacity = Math.max(1, settings.booking.capacity || 1)
  const finalCount = await appointments.countDocuments({
    date: input.date,
    time: input.time,
    status: { $nin: ['cancelled'] },
  })
  if (finalCount > capacity) {
    await appointments.deleteOne({ _id: appointmentId as never })
    return apiError('That slot was just taken. Please choose another time.', 409, {
      fields: { time: 'No longer available.' },
    })
  }

  const when = `${formatBookingDate(input.date)} at ${formatTimeLabel(input.time)}`
  const inbox = adminInbox(settings.email)
  const customerWhatsApp = whatsappLink(
    settings.whatsapp,
    `Hello ${settings.brandName}, I just booked ${serviceTitle} (ref ${code}) for ${when}. Vehicle: ${vehicle}. Please confirm my slot.`,
  )

  const [adminSent, userSent] = await Promise.all([
    sendMail({
      to: inbox,
      replyTo: email || undefined,
      subject: `New booking ${code} — ${input.name}`,
      text: [
        `New service booking: ${code}`,
        `When: ${when}`,
        `Service: ${serviceTitle}`,
        `Customer: ${input.name} · ${input.phone}${email ? ` · ${email}` : ''}`,
        `Vehicle: ${vehicle}`,
        `Notes: ${input.notes || '—'}`,
        '',
        `Call customer: ${telLink(input.phone)}`,
        `WhatsApp customer: ${whatsappLink(input.phone, `Hello ${input.name}, this is ${settings.brandName} about your booking ${code}.`)}`,
        '',
        `Manage in admin: ${process.env.BETTER_AUTH_URL ?? ''}/admin/appointments`,
      ].join('\n'),
    }),
    email
      ? sendMail({
          to: email,
          replyTo: inbox,
          subject: `Booking received — ${code} at ${settings.brandName}`,
          text: [
            `Hi ${input.name},`,
            '',
            `Thanks for booking with ${settings.brandName}. We have received your request:`,
            `${serviceTitle} — ${when}`,
            `Vehicle: ${vehicle}`,
            `Reference: ${code}`,
            '',
            `Your slot is not confirmed until we reply — we confirm by phone, WhatsApp or email the same working day.`,
            '',
            `Need to change something? WhatsApp us: ${customerWhatsApp}`,
            `Or call the workshop: ${settings.phone}`,
            '',
            `Find your bookings any time at ${process.env.BETTER_AUTH_URL ?? ''}/account`,
            `${settings.brandName} · ${settings.address} · ${settings.email}`,
          ].join('\n'),
        })
      : Promise.resolve(false),
  ])

  await notifyByEmail(email || undefined, {
    userId: account?.id,
    title: `Booking received — ${code}`,
    body: `${serviceTitle} on ${when}. We will confirm your slot the same working day.`,
    href: '/account',
  })

  return apiOk(
    {
      code,
      emailed: userSent,
      adminNotified: adminSent,
      appointment: {
        serviceTitle,
        date: input.date,
        time: input.time,
        vehicle,
      },
    },
    201,
  )
}
