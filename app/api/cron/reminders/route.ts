import { NextResponse } from 'next/server'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, sendMail } from '@/lib/email'
import { formatBookingDate, formatTimeLabel, nowIso } from '@/lib/format'
import { notifyByEmail } from '@/lib/notify'

export const dynamic = 'force-dynamic'

function dateStr(offsetDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  await ensureSeeded()
  const db = getDb()
  const settings = await getSettings()
  const inbox = adminInbox(settings.email)
  const tomorrow = dateStr(1)

  // 1. Appointment reminders — one day before the booked slot.
  const due = await db
    .collection('appointment')
    .find({
      date: tomorrow,
      status: { $in: ['pending', 'confirmed'] },
      reminderSentAt: { $exists: false },
    })
    .limit(50)
    .toArray()

  let reminders = 0
  for (const appointment of due) {
    const email = String(appointment.email || '')
    const when = `${formatBookingDate(String(appointment.date))} at ${formatTimeLabel(String(appointment.time))}`
    if (email) {
      await sendMail({
        to: email,
        replyTo: inbox,
        subject: `Reminder: your ${appointment.serviceTitle} booking is tomorrow (${appointment.code})`,
        text: [
          `Hi ${appointment.name},`,
          '',
          `A quick reminder that ${settings.brandName} has your ${appointment.serviceTitle} booking for tomorrow, ${when}.`,
          `Vehicle: ${[appointment.vehicleYear, appointment.vehicleMake, appointment.vehicleModel].filter(Boolean).join(' ')}`,
          `Reference: ${appointment.code}`,
          '',
          `If you need to move it, call ${settings.phone} or WhatsApp wa.me/${settings.whatsapp}.`,
          '',
          `See you soon,`,
          settings.brandName,
        ].join('\n'),
      })
      await notifyByEmail(email, {
        userId: appointment.userId ? String(appointment.userId) : undefined,
        title: 'Reminder: service tomorrow',
        body: `${appointment.serviceTitle} — ${when}. Reference ${appointment.code}.`,
        href: '/account',
      })
    }
    await db
      .collection('appointment')
      .updateOne(
        { _id: appointment._id },
        { $set: { reminderSentAt: nowIso(), updatedAt: nowIso() } },
      )
    reminders += 1
  }

  // 2. Routine maintenance follow-up — roughly three months after a completed job.
  const cutoff = dateStr(-90)
  const completed = await db
    .collection('appointment')
    .find({
      status: 'completed',
      date: { $lte: cutoff },
      maintenanceReminderSentAt: { $exists: false },
      email: { $nin: ['', null] },
    })
    .limit(30)
    .toArray()

  let maintenance = 0
  for (const appointment of completed) {
    const email = String(appointment.email || '')
    if (email) {
      await sendMail({
        to: email,
        replyTo: inbox,
        subject: `Time for your next service, ${appointment.name}?`,
        text: [
          `Hello ${appointment.name},`,
          '',
          `It has been about three months since your ${appointment.serviceTitle} at ${settings.brandName}.`,
          `Would you like to schedule the next maintenance appointment? Reply here, call ${settings.phone}, or book online: ${process.env.BETTER_AUTH_URL ?? ''}/book`,
          '',
          `Safe driving,`,
          settings.brandName,
        ].join('\n'),
      })
      await notifyByEmail(email, {
        userId: appointment.userId ? String(appointment.userId) : undefined,
        title: 'Routine maintenance reminder',
        body: `It has been about three months since your ${appointment.serviceTitle}. Book your next visit any time.`,
        href: '/book',
      })
    }
    await db
      .collection('appointment')
      .updateOne(
        { _id: appointment._id },
        { $set: { maintenanceReminderSentAt: nowIso(), updatedAt: nowIso() } },
      )
    maintenance += 1
  }

  return NextResponse.json({ ok: true, reminders, maintenance })
}
