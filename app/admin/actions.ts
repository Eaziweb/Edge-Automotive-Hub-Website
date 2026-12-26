'use server'

import crypto from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { isAdminModule, MODULE_KEYS, type AdminModule } from '@/lib/admin-modules'
import { auth } from '@/lib/auth'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { adminInbox, emailConfigured, sendMail } from '@/lib/email'
import { formatBookingDate, formatTimeLabel, nowIso, slugify } from '@/lib/format'
import { buildCampaignMail, unsubscribeToken } from '@/lib/newsletter'
import { notifyByEmail } from '@/lib/notify'
import { canAccess, getCurrentUser, type SessionUser } from '@/lib/session'
import {
  adminCreateSchema,
  adminSubscriberImportSchema,
  adminSubscriberSchema,
  adminUpdateSchema,
  campaignInputSchema,
  faqInputSchema,
  flattenIssues,
  newsletterSettingsSchema,
  reviewInputSchema,
  serviceInputSchema,
  settingsSchema,
  vehicleInputSchema,
} from '@/lib/validation'
import type { CampaignRecipient } from '@/lib/types'

export type ActionResult<T = Record<string, unknown>> =
  | { ok: true; data?: T }
  | { ok: false; error: string; fields?: Record<string, string> }

type Guard = { ok: true; user: SessionUser } | { ok: false; error: string }

async function guard(module: AdminModule | 'team'): Promise<Guard> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Your session has expired. Sign in again.' }
  if (module === 'team') {
    return user.role === 'superadmin'
      ? { ok: true, user }
      : { ok: false, error: 'Only a superadmin can manage team access.' }
  }
  if (!canAccess(user, module)) return { ok: false, error: 'You do not have access to this page.' }
  return { ok: true, user }
}

function invalidId<T = Record<string, unknown>>(): ActionResult<T> {
  return { ok: false, error: 'That record could not be found. Refresh and try again.' }
}

function revalidateSite() {
  for (const path of ['/', '/services', '/vehicles', '/about', '/contact', '/book', '/quote', '/emergency']) {
    revalidatePath(path)
  }
}

async function hashPassword(password: string) {
  const ctx = (await auth.$context) as unknown as {
    password: { hash: (value: string) => Promise<string> }
  }
  return ctx.password.hash(password)
}

/* ---------------- appointments ---------------- */

const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const

export async function updateAppointment(
  id: string,
  patch: { status?: string; adminNotes?: string },
): Promise<ActionResult> {
  const g = await guard('appointments')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const update: Record<string, unknown> = { updatedAt: nowIso() }
  if (patch.status !== undefined) {
    if (!APPOINTMENT_STATUSES.includes(patch.status as (typeof APPOINTMENT_STATUSES)[number])) {
      return { ok: false, error: 'Unknown appointment status.' }
    }
    update.status = patch.status
  }
  if (patch.adminNotes !== undefined) {
    if (typeof patch.adminNotes !== 'string' || patch.adminNotes.length > 2000) {
      return { ok: false, error: 'Notes must be under 2000 characters.' }
    }
    update.adminNotes = patch.adminNotes.trim()
  }
  await ensureSeeded()
  const db = getDb()
  const result = await db.collection('appointment').updateOne({ _id: id as never }, { $set: update })
  if (!result.matchedCount) return invalidId()

  if (patch.status === 'confirmed' || patch.status === 'completed') {
    const appointment = await db.collection('appointment').findOne({ _id: id as never })
    if (appointment) {
      const settings = await getSettings().catch(() => null)
      const brand = settings?.brandName ?? 'Edge Automotive Hub'
      const email = String(appointment.email || '')
      const when = `${formatBookingDate(String(appointment.date || ''))} at ${formatTimeLabel(String(appointment.time || ''))}`
      const vehicle = [appointment.vehicleYear, appointment.vehicleMake, appointment.vehicleModel]
        .filter(Boolean)
        .join(' ')
      const confirmed = patch.status === 'confirmed'
      const title = confirmed ? 'Booking confirmed' : 'Service completed'
      const body = confirmed
        ? `Your ${appointment.serviceTitle} booking for ${when} is confirmed. Reference ${appointment.code}.`
        : `Your ${appointment.serviceTitle} is ready for collection. Reference ${appointment.code}. Thank you for choosing ${brand}.`
      await notifyByEmail(email || undefined, {
        userId: appointment.userId ? String(appointment.userId) : undefined,
        title,
        body,
        href: '/account',
      })
      if (email && settings) {
        await sendMail({
          to: email,
          replyTo: adminInbox(settings.email),
          subject: `${title} — ${appointment.code} at ${brand}`,
          text: confirmed
            ? [
                `Hi ${appointment.name},`,
                '',
                `Great news — your ${appointment.serviceTitle} booking is confirmed for ${when}.`,
                `Vehicle: ${vehicle}`,
                `Reference: ${appointment.code}`,
                '',
                `Need to reschedule? Call ${settings.phone} or WhatsApp wa.me/${settings.whatsapp}.`,
                `${brand} · ${settings.address}`,
              ].join('\n')
            : [
                `Hi ${appointment.name},`,
                '',
                `Your ${appointment.serviceTitle} is complete and the ${vehicle} is ready for collection.`,
                `Reference: ${appointment.code}`,
                '',
                `Your repair is backed for 12 months / 12,000 km. If anything does not feel right, call ${settings.phone}.`,
                `${brand} · ${settings.address}`,
              ].join('\n'),
        })
      }
    }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/appointments')
  return { ok: true }
}

/* ---------------- services ---------------- */

export async function saveService(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('services')
  if (!g.ok) return g
  const parsed = serviceInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  await ensureSeeded()
  const collection = getDb().collection('service')
  const now = nowIso()

  const record = {
    title: data.title,
    category: data.category,
    group: data.group || '',
    popular: data.popular,
    icon: data.icon || 'diagnostics',
    summary: data.summary,
    description: data.description.map((item) => item.trim()).filter(Boolean),
    image: data.image,
    startingPrice: data.startingPrice,
    duration: data.duration,
    highlights: data.highlights.map((item) => item.trim()).filter(Boolean),
    suitableFor: data.suitableFor.map((item) => item.trim()).filter(Boolean),
    featured: data.featured,
    active: data.active,
    order: data.order,
    updatedAt: now,
  }

  if (data.id) {
    const result = await collection.updateOne({ _id: data.id as never }, { $set: record })
    if (!result.matchedCount) return invalidId()
    revalidateSite()
    revalidatePath('/admin/services')
    return { ok: true, data: { id: data.id } }
  }

  const baseSlug = slugify(data.title) || 'service'
  let slug = baseSlug
  const clash = await collection.findOne({ slug })
  if (clash) slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`

  const id = crypto.randomUUID()
  await collection.insertOne({ _id: id as never, ...record, slug, createdAt: now })
  revalidateSite()
  revalidatePath('/admin/services')
  return { ok: true, data: { id } }
}

export async function deleteService(id: string): Promise<ActionResult> {
  const g = await guard('services')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const result = await getDb().collection('service').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidateSite()
  revalidatePath('/admin/services')
  return { ok: true }
}

/* ---------------- vehicles ---------------- */

export async function saveVehicle(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('vehicles')
  if (!g.ok) return g
  const parsed = vehicleInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  if (data.yearFrom > data.yearTo) {
    return { ok: false, error: 'The first year must be earlier than or equal to the last year.', fields: { yearFrom: 'Check the year range.' } }
  }
  await ensureSeeded()
  const collection = getDb().collection('vehicle')
  const now = nowIso()
  const record = {
    make: data.make,
    model: data.model,
    bodyType: data.bodyType,
    yearFrom: data.yearFrom,
    yearTo: data.yearTo,
    image: data.image,
    note: data.note,
    active: data.active,
    order: data.order,
    updatedAt: now,
  }

  if (data.id) {
    const result = await collection.updateOne({ _id: data.id as never }, { $set: record })
    if (!result.matchedCount) return invalidId()
    revalidateSite()
    revalidatePath('/admin/vehicles')
    return { ok: true, data: { id: data.id } }
  }

  const baseSlug = slugify(`${data.make} ${data.model}`) || 'vehicle'
  let slug = baseSlug
  const clash = await collection.findOne({ slug })
  if (clash) slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`

  const id = crypto.randomUUID()
  await collection.insertOne({ _id: id as never, ...record, slug, createdAt: now })
  revalidateSite()
  revalidatePath('/admin/vehicles')
  return { ok: true, data: { id } }
}

export async function deleteVehicle(id: string): Promise<ActionResult> {
  const g = await guard('vehicles')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const result = await getDb().collection('vehicle').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidateSite()
  revalidatePath('/admin/vehicles')
  return { ok: true }
}

/* ---------------- quotes ---------------- */

const QUOTE_STATUSES = ['new', 'reviewing', 'quoted', 'accepted', 'declined', 'closed'] as const

export async function updateQuote(
  id: string,
  patch: { status?: string; estimate?: string; estimateNotes?: string },
): Promise<ActionResult> {
  const g = await guard('quotes')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const update: Record<string, unknown> = { updatedAt: nowIso() }
  if (patch.status !== undefined) {
    if (!QUOTE_STATUSES.includes(patch.status as (typeof QUOTE_STATUSES)[number])) {
      return { ok: false, error: 'Unknown quote status.' }
    }
    update.status = patch.status
  }
  if (patch.estimate !== undefined) {
    if (typeof patch.estimate !== 'string' || patch.estimate.length > 120) {
      return { ok: false, error: 'Keep the estimate under 120 characters.' }
    }
    update.estimate = patch.estimate.trim()
  }
  if (patch.estimateNotes !== undefined) {
    if (typeof patch.estimateNotes !== 'string' || patch.estimateNotes.length > 2000) {
      return { ok: false, error: 'Estimate notes must be under 2000 characters.' }
    }
    update.estimateNotes = patch.estimateNotes.trim()
  }
  await ensureSeeded()
  const db = getDb()
  const result = await db.collection('quote').updateOne({ _id: id as never }, { $set: update })
  if (!result.matchedCount) return invalidId()

  if (patch.status || patch.estimate !== undefined) {
    const quote = await db.collection('quote').findOne({ _id: id as never })
    if (quote && quote.email) {
      const settings = await getSettings().catch(() => null)
      const brand = settings?.brandName ?? 'Edge Automotive Hub'
      const email = String(quote.email)
      const estimate = String(quote.estimate || '')
      const isQuoted = quote.status === 'quoted' || estimate
      if (isQuoted) {
        const title = estimate ? `Your quote is ready — ${quote.code}` : `Quote ${quote.code} updated`
        const body = estimate
          ? `${quote.serviceTitle} for the ${quote.vehicle}: ${estimate}. ${quote.estimateNotes || ''}`.trim()
          : `We have updated your quote request for the ${quote.vehicle}. Reference ${quote.code}.`
        await notifyByEmail(email, {
          userId: quote.userId ? String(quote.userId) : undefined,
          title,
          body,
          href: '/account',
        })
        await sendMail({
          to: email,
          replyTo: adminInbox(settings?.email),
          subject: `${title} at ${brand}`,
          text: [
            `Hi ${quote.name},`,
            '',
            `Good news — your ${quote.serviceTitle} quote is ready.`,
            `Vehicle: ${quote.vehicle}`,
            estimate ? `Estimate: ${estimate}` : '',
            quote.estimateNotes || '',
            '',
            `Reference: ${quote.code}. This estimate is valid for 30 days.`,
            `To accept or ask a question, call ${settings?.phone ?? ''} or reply to this email.`,
            `${brand} · ${settings?.address ?? ''}`,
          ]
            .filter((line) => line !== '')
            .join('\n'),
        })
      }
    }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/quotes')
  return { ok: true }
}

/* ---------------- emergency ---------------- */

const EMERGENCY_STATUSES = ['new', 'dispatched', 'resolved', 'cancelled'] as const

export async function updateEmergency(id: string, patch: { status?: string }): Promise<ActionResult> {
  const g = await guard('emergency')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  if (!patch.status || !EMERGENCY_STATUSES.includes(patch.status as (typeof EMERGENCY_STATUSES)[number])) {
    return { ok: false, error: 'Unknown roadside status.' }
  }
  await ensureSeeded()
  const result = await getDb()
    .collection('emergency')
    .updateOne({ _id: id as never }, { $set: { status: patch.status, updatedAt: nowIso() } })
  if (!result.matchedCount) return invalidId()
  revalidatePath('/admin')
  revalidatePath('/admin/emergency')
  return { ok: true }
}

/* ---------------- reviews ---------------- */

export async function saveReview(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('reviews')
  if (!g.ok) return g
  const parsed = reviewInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  await ensureSeeded()
  const collection = getDb().collection('review')
  const now = nowIso()
  const record = {
    name: data.name,
    vehicle: data.vehicle,
    service: data.service,
    rating: data.rating,
    quote: data.quote,
    date: data.date || now.slice(0, 10),
    featured: data.featured,
    published: data.published,
    order: data.order,
    updatedAt: now,
  }
  if (data.id) {
    // Editing a sample testimonial turns it into a real one.
    const result = await collection.updateOne(
      { _id: data.id as never },
      { $set: { ...record, seed: false } },
    )
    if (!result.matchedCount) return invalidId()
    revalidateSite()
    revalidatePath('/admin/reviews')
    return { ok: true, data: { id: data.id } }
  }
  const id = crypto.randomUUID()
  await collection.insertOne({ _id: id as never, ...record, seed: false, createdAt: now })
  revalidateSite()
  revalidatePath('/admin/reviews')
  return { ok: true, data: { id } }
}

export async function clearSampleReviews(): Promise<ActionResult<{ removed: number }>> {
  const g = await guard('reviews')
  if (!g.ok) return g
  await ensureSeeded()
  const result = await getDb().collection('review').deleteMany({ seed: true })
  revalidateSite()
  revalidatePath('/admin/reviews')
  revalidatePath('/admin')
  return { ok: true, data: { removed: result.deletedCount } }
}

export async function deleteReview(id: string): Promise<ActionResult> {
  const g = await guard('reviews')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const result = await getDb().collection('review').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidateSite()
  revalidatePath('/admin/reviews')
  return { ok: true }
}

/* ---------------- FAQs ---------------- */

export async function saveFaq(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('faqs')
  if (!g.ok) return g
  const parsed = faqInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  await ensureSeeded()
  const collection = getDb().collection('faq')
  const now = nowIso()
  const record = {
    question: data.question,
    answer: data.answer,
    active: data.active,
    order: data.order,
    updatedAt: now,
  }
  if (data.id) {
    const result = await collection.updateOne({ _id: data.id as never }, { $set: record })
    if (!result.matchedCount) return invalidId()
    revalidateSite()
    revalidatePath('/admin/faqs')
    return { ok: true, data: { id: data.id } }
  }
  const id = crypto.randomUUID()
  await collection.insertOne({ _id: id as never, ...record, createdAt: now })
  revalidateSite()
  revalidatePath('/admin/faqs')
  return { ok: true, data: { id } }
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  const g = await guard('faqs')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const result = await getDb().collection('faq').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidateSite()
  revalidatePath('/admin/faqs')
  return { ok: true }
}

/* ---------------- messages ---------------- */

export async function updateMessage(id: string, patch: { read?: boolean }): Promise<ActionResult> {
  const g = await guard('messages')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  await ensureSeeded()
  const result = await getDb()
    .collection('message')
    .updateOne({ _id: id as never }, { $set: { read: Boolean(patch.read), updatedAt: nowIso() } })
  if (!result.matchedCount) return invalidId()
  revalidatePath('/admin/messages')
  revalidatePath('/admin')
  return { ok: true }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const g = await guard('messages')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  const result = await getDb().collection('message').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidatePath('/admin/messages')
  revalidatePath('/admin')
  return { ok: true }
}

/* ---------------- site content ---------------- */

export async function updateSettings(input: unknown): Promise<ActionResult> {
  const g = await guard('content')
  if (!g.ok) return g
  const parsed = settingsSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  await ensureSeeded()
  await getDb()
    .collection('settings')
    .updateOne(
      { _id: 'site' as never },
      { $set: { ...parsed.data, updatedAt: nowIso() } },
      { upsert: true },
    )
  revalidateSite()
  revalidatePath('/admin/content')
  return { ok: true }
}

/* ---------------- team (superadmin only) ---------------- */

export async function createAdmin(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('team')
  if (!g.ok) return g
  const parsed = adminCreateSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  const email = data.email.toLowerCase()
  await ensureSeeded()
  const db = getDb()
  const existing = await db.collection('user').findOne({ email })
  if (existing) {
    return { ok: false, error: 'An account with that email already exists.', fields: { email: 'Already in use.' } }
  }
  const permissions = data.permissions.filter(isAdminModule)
  const passwordHash = await hashPassword(data.password)
  const id = crypto.randomUUID()
  const now = new Date()

  await db.collection('user').insertOne({
    _id: id as never,
    name: data.name,
    email,
    emailVerified: true,
    image: null,
    role: data.role,
    permissions: data.role === 'superadmin' ? [...MODULE_KEYS] : permissions,
    active: data.active,
    createdAt: now,
    updatedAt: now,
  })
  await db.collection('account').insertOne({
    _id: crypto.randomUUID() as never,
    userId: id,
    accountId: id,
    providerId: 'credential',
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  })
  revalidatePath('/admin/superadmin')
  return { ok: true, data: { id } }
}

export async function updateAdmin(input: unknown): Promise<ActionResult> {
  const g = await guard('team')
  if (!g.ok) return g
  const parsed = adminUpdateSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  await ensureSeeded()
  const db = getDb()
  const users = db.collection('user')
  const target = await users.findOne({ _id: data.id as never })
  if (!target) return invalidId()

  const nextRole = data.role
  const nextActive = data.active
  if (String(target._id) === g.user.id && (!nextActive || nextRole !== 'superadmin')) {
    return { ok: false, error: 'You cannot remove your own superadmin access or deactivate yourself.' }
  }
  if (target.role === 'superadmin' && target.active !== false && (nextRole !== 'superadmin' || !nextActive)) {
    const otherSuperadmins = await users.countDocuments({
      _id: { $ne: target._id },
      role: 'superadmin',
      active: { $ne: false },
    })
    if (otherSuperadmins === 0) {
      return { ok: false, error: 'At least one active superadmin must remain.' }
    }
  }

  const nextPermissions =
    nextRole === 'superadmin'
      ? [...MODULE_KEYS]
      : data.permissions.filter(isAdminModule)
  const now = new Date()

  await users.updateOne(
    { _id: target._id },
    {
      $set: {
        name: data.name,
        role: nextRole,
        permissions: nextPermissions,
        active: nextActive,
        updatedAt: now,
      },
    },
  )

  if (data.password) {
    const passwordHash = await hashPassword(data.password)
    const accounts = db.collection('account')
    const result = await accounts.updateOne(
      { userId: data.id, providerId: 'credential' },
      { $set: { password: passwordHash, updatedAt: now } },
    )
    if (!result.matchedCount) {
      await accounts.insertOne({
        _id: crypto.randomUUID() as never,
        userId: data.id,
        accountId: data.id,
        providerId: 'credential',
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      })
    }
    // A password reset signs the account out everywhere.
    await db.collection('session').deleteMany({ userId: data.id })
  }
  if (!nextActive) {
    await db.collection('session').deleteMany({ userId: data.id })
  }

  revalidatePath('/admin/superadmin')
  return { ok: true }
}

export async function deleteAdmin(id: string): Promise<ActionResult> {
  const g = await guard('team')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  if (id === g.user.id) return { ok: false, error: 'You cannot delete your own account.' }
  await ensureSeeded()
  const db = getDb()
  const users = db.collection('user')
  const target = await users.findOne({ _id: id as never })
  if (!target) return invalidId()
  if (target.role === 'superadmin' && target.active !== false) {
    const others = await users.countDocuments({
      _id: { $ne: target._id },
      role: 'superadmin',
      active: { $ne: false },
    })
    if (others === 0) return { ok: false, error: 'At least one active superadmin must remain.' }
  }
  await Promise.all([
    users.deleteOne({ _id: target._id }),
    db.collection('account').deleteMany({ userId: id }),
    db.collection('session').deleteMany({ userId: id }),
  ])
  revalidatePath('/admin/superadmin')
  return { ok: true }
}

/* ---------------- newsletter subscribers ---------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CAMPAIGN_BATCH_SIZE = 5

export interface CampaignProgress {
  total: number
  sent: number
  failed: number
  pending: number
  status: 'sending' | 'sent'
}

function campaignProgress(recipients: CampaignRecipient[], status?: 'sending' | 'sent'): CampaignProgress {
  const sent = recipients.filter((recipient) => recipient.status === 'sent').length
  const failed = recipients.filter((recipient) => recipient.status === 'failed').length
  const pending = recipients.filter((recipient) => recipient.status === 'pending').length
  return {
    total: recipients.length,
    sent,
    failed,
    pending,
    status: status ?? (pending > 0 ? 'sending' : 'sent'),
  }
}

function isDuplicateKey(error: unknown) {
  return Boolean(error && typeof error === 'object' && (error as { code?: number }).code === 11000)
}

export async function saveSubscriber(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  const parsed = adminSubscriberSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  const email = data.email.toLowerCase()
  await ensureSeeded()
  const subscribers = getDb().collection('subscriber')
  const now = nowIso()
  let savedId = data.id ?? ''

  try {
    if (data.id) {
      const existing = await subscribers.findOne({ _id: data.id as never })
      if (!existing) return invalidId()
      const result = await subscribers.updateOne(
        { _id: data.id as never },
        {
          $set: {
            name: data.name,
            email,
            source: data.source || String(existing.source ?? 'manual'),
            active: data.active,
            updatedAt: now,
          },
        },
      )
      if (!result.matchedCount) return invalidId()
    } else {
      const existing = await subscribers.findOne({ email })
      if (existing) {
        return { ok: false, error: 'That email is already on the list.', fields: { email: 'Already subscribed.' } }
      }
      savedId = crypto.randomUUID()
      await subscribers.insertOne({
        _id: savedId as never,
        name: data.name,
        email,
        source: data.source || 'manual',
        active: data.active,
        unsubscribeToken: unsubscribeToken(),
        createdAt: now,
        updatedAt: now,
      })
    }
  } catch (error) {
    if (isDuplicateKey(error)) {
      return { ok: false, error: 'That email is already on the list.', fields: { email: 'Already subscribed.' } }
    }
    throw error
  }

  revalidatePath('/admin/subscribers')
  return { ok: true, data: { id: savedId } }
}

export async function updateSubscriber(id: string, patch: { active?: boolean }): Promise<ActionResult> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  await ensureSeeded()
  const result = await getDb()
    .collection('subscriber')
    .updateOne(
      { _id: id as never },
      { $set: { active: Boolean(patch.active), updatedAt: nowIso() } },
    )
  if (!result.matchedCount) return invalidId()
  revalidatePath('/admin/subscribers')
  return { ok: true }
}

export async function deleteSubscriber(id: string): Promise<ActionResult> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  await ensureSeeded()
  const result = await getDb().collection('subscriber').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidatePath('/admin/subscribers')
  return { ok: true }
}

export async function bulkUpdateSubscribers(
  ids: unknown,
  action: unknown,
): Promise<ActionResult<{ count: number }>> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  const list = Array.isArray(ids)
    ? Array.from(new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))).slice(0, 2000)
    : []
  if (!list.length) return { ok: false, error: 'Select at least one subscriber first.' }
  if (action !== 'activate' && action !== 'deactivate' && action !== 'delete') {
    return { ok: false, error: 'Unknown bulk action.' }
  }
  await ensureSeeded()
  const subscribers = getDb().collection('subscriber')
  if (action === 'delete') {
    const result = await subscribers.deleteMany({ _id: { $in: list as never[] } })
    revalidatePath('/admin/subscribers')
    return { ok: true, data: { count: result.deletedCount } }
  }
  const result = await subscribers.updateMany(
    { _id: { $in: list as never[] } },
    { $set: { active: action === 'activate', updatedAt: nowIso() } },
  )
  revalidatePath('/admin/subscribers')
  return { ok: true, data: { count: result.modifiedCount } }
}

export async function importSubscribers(
  input: unknown,
): Promise<ActionResult<{ added: number; skipped: number; invalid: number }>> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  const parsed = adminSubscriberImportSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the imported list.', fields: flattenIssues(parsed.error) }
  }
  const source = parsed.data.source || 'import'
  const now = nowIso()
  const seen = new Set<string>()
  // Build one upsert per unique valid address so existing subscribers are left untouched.
  const ops = []
  let invalid = 0
  for (const row of parsed.data.rows) {
    const email = row.email.trim().toLowerCase()
    if (!EMAIL_RE.test(email) || email.length > 160) {
      invalid += 1
      continue
    }
    if (seen.has(email)) continue
    seen.add(email)
    const name = row.name.trim().slice(0, 80) || email.split('@')[0]
    ops.push({
      updateOne: {
        filter: { email },
        update: {
          $setOnInsert: {
            _id: crypto.randomUUID() as never,
            name,
            email,
            source,
            active: true,
            unsubscribeToken: unsubscribeToken(),
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    })
  }
  if (!ops.length) return { ok: true, data: { added: 0, skipped: 0, invalid } }

  await ensureSeeded()
  const result = await getDb().collection('subscriber').bulkWrite(ops, { ordered: false })
  revalidatePath('/admin/subscribers')
  return { ok: true, data: { added: result.upsertedCount, skipped: ops.length - result.upsertedCount, invalid } }
}

/* ---------------- newsletter campaigns ---------------- */

export async function saveCampaign(input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  const parsed = campaignInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  await ensureSeeded()
  const collection = getDb().collection('newsletterCampaign')
  const now = nowIso()
  const record = {
    subject: data.subject,
    preview: data.preview,
    body: data.body,
    updatedAt: now,
  }

  if (data.id) {
    const existing = await collection.findOne({ _id: data.id as never })
    if (!existing) return invalidId()
    if (existing.status !== 'draft') {
      return { ok: false, error: 'This campaign has already gone out. Duplicate it to make changes.' }
    }
    await collection.updateOne({ _id: data.id as never }, { $set: record })
    revalidatePath('/admin/subscribers')
    return { ok: true, data: { id: data.id } }
  }

  const id = crypto.randomUUID()
  await collection.insertOne({
    _id: id as never,
    ...record,
    status: 'draft',
    recipients: [],
    sentAt: null,
    createdBy: g.user.name || g.user.email || 'Admin',
    createdAt: now,
  })
  revalidatePath('/admin/subscribers')
  return { ok: true, data: { id } }
}

export async function deleteCampaign(id: string): Promise<ActionResult> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  if (typeof id !== 'string' || !id) return invalidId()
  await ensureSeeded()
  const result = await getDb().collection('newsletterCampaign').deleteOne({ _id: id as never })
  if (!result.deletedCount) return invalidId()
  revalidatePath('/admin/subscribers')
  return { ok: true }
}

export async function sendCampaignTest(id: string, email: string): Promise<ActionResult> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  if (!emailConfigured()) {
    return {
      ok: false,
      error: 'Email delivery is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the environment first.',
    }
  }
  if (typeof id !== 'string' || !id) return invalidId()
  const to = String(email ?? '').trim().toLowerCase()
  if (!EMAIL_RE.test(to)) return { ok: false, error: 'Enter a valid email address for the test.', fields: { testEmail: 'Enter a valid email address.' } }

  await ensureSeeded()
  const campaign = await getDb().collection('newsletterCampaign').findOne({ _id: id as never })
  if (!campaign) return invalidId()
  const settings = await getSettings()
  const mail = buildCampaignMail(
    { subject: String(campaign.subject ?? ''), preview: String(campaign.preview ?? ''), body: String(campaign.body ?? '') },
    { name: g.user.name || 'there' },
    settings,
  )
  const sent = await sendMail({
    to,
    replyTo: adminInbox(settings.email),
    subject: `[Test] ${mail.subject}`,
    text: `This is a test send. Your subscribers will receive the real campaign.\n\n${mail.text}`,
    html: mail.html,
  })
  if (!sent) {
    return { ok: false, error: 'The email provider rejected the test message. Check RESEND_API_KEY and EMAIL_FROM.' }
  }
  return { ok: true }
}

// Sends the next small batch of a campaign so each request stays quick.
// Calling it again picks up exactly where it stopped, which also makes a
// half-finished send safe to resume from the dashboard.
export async function sendCampaignBatch(
  id: string,
  options?: { retryFailed?: boolean },
): Promise<ActionResult<CampaignProgress>> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  if (!emailConfigured()) {
    return {
      ok: false,
      error: 'Email delivery is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the environment first.',
    }
  }
  if (typeof id !== 'string' || !id) return invalidId()
  await ensureSeeded()
  const db = getDb()
  const collection = db.collection('newsletterCampaign')
  const campaign = await collection.findOne({ _id: id as never })
  if (!campaign) return invalidId()

  let recipients: CampaignRecipient[] = Array.isArray(campaign.recipients)
    ? (campaign.recipients as CampaignRecipient[]).map((recipient) => ({ ...recipient }))
    : []
  const now = nowIso()

  if (recipients.length === 0) {
    const subscribers = await db
      .collection('subscriber')
      .find({ active: { $ne: false } })
      .sort({ createdAt: 1 })
      .toArray()
    if (!subscribers.length) {
      return { ok: false, error: 'There are no active subscribers to send to yet.' }
    }
    const missingTokens = subscribers.filter((subscriber) => !subscriber.unsubscribeToken)
    if (missingTokens.length) {
      await db.collection('subscriber').bulkWrite(
        missingTokens.map((subscriber) => ({
          updateOne: {
            filter: { _id: subscriber._id },
            update: { $set: { unsubscribeToken: unsubscribeToken(), updatedAt: now } },
          },
        })),
      )
    }
    recipients = subscribers.map((subscriber) => ({
      email: String(subscriber.email ?? '').toLowerCase(),
      name: String(subscriber.name ?? ''),
      status: 'pending' as const,
    }))
  } else if (options?.retryFailed) {
    recipients = recipients.map((recipient) =>
      recipient.status === 'failed'
        ? { email: recipient.email, name: recipient.name, status: 'pending' as const }
        : recipient,
    )
  }

  const pending = recipients.filter((recipient) => recipient.status === 'pending')
  if (pending.length === 0) {
    const status = 'sent' as const
    await collection.updateOne(
      { _id: campaign._id },
      { $set: { recipients, status, sentAt: campaign.sentAt || now, updatedAt: now } },
    )
    revalidatePath('/admin/subscribers')
    return { ok: true, data: campaignProgress(recipients, status) }
  }

  const batch = pending.slice(0, CAMPAIGN_BATCH_SIZE)
  const settings = await getSettings()
  const subscriberDocs = await db
    .collection('subscriber')
    .find({ email: { $in: batch.map((recipient) => recipient.email) } })
    .toArray()
  const tokens = new Map(
    subscriberDocs.map((subscriber) => [
      String(subscriber.email ?? '').toLowerCase(),
      subscriber.unsubscribeToken ? String(subscriber.unsubscribeToken) : undefined,
    ]),
  )

  const outcomes = await Promise.all(
    batch.map(async (recipient) => {
      const mail = buildCampaignMail(
        {
          subject: String(campaign.subject ?? ''),
          preview: String(campaign.preview ?? ''),
          body: String(campaign.body ?? ''),
        },
        { name: recipient.name, unsubscribeToken: tokens.get(recipient.email) },
        settings,
      )
      const ok = await sendMail({
        to: recipient.email,
        replyTo: adminInbox(settings.email),
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      })
      return { email: recipient.email, ok }
    }),
  )

  const outcomeByEmail = new Map(outcomes.map((outcome) => [outcome.email, outcome.ok]))
  const batchEmails = new Set(batch.map((recipient) => recipient.email))
  const sentAt = nowIso()
  recipients = recipients.map((recipient) => {
    if (!batchEmails.has(recipient.email) || recipient.status !== 'pending') return recipient
    if (outcomeByEmail.get(recipient.email)) {
      return { email: recipient.email, name: recipient.name, status: 'sent' as const, sentAt }
    }
    return {
      email: recipient.email,
      name: recipient.name,
      status: 'failed' as const,
      error: 'The email provider rejected or timed out on this address.',
    }
  })

  const remaining = recipients.filter((recipient) => recipient.status === 'pending').length
  const status = remaining > 0 ? ('sending' as const) : ('sent' as const)
  await collection.updateOne(
    { _id: campaign._id },
    {
      $set: {
        recipients,
        status,
        ...(status === 'sent' ? { sentAt: campaign.sentAt || sentAt } : {}),
        updatedAt: sentAt,
      },
    },
  )
  revalidatePath('/admin/subscribers')
  return { ok: true, data: campaignProgress(recipients, status) }
}

/* ---------------- newsletter section content ---------------- */

export async function updateNewsletterSection(input: unknown): Promise<ActionResult> {
  const g = await guard('subscribers')
  if (!g.ok) return g
  const parsed = newsletterSettingsSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fields: flattenIssues(parsed.error) }
  }
  const data = parsed.data
  const perks = data.perks.map((perk) => perk.trim()).filter(Boolean)
  if (!perks.length) {
    return { ok: false, error: 'Add at least one benefit.', fields: { perks: 'Add at least one benefit.' } }
  }
  await ensureSeeded()
  await getDb()
    .collection('settings')
    .updateOne(
      { _id: 'site' as never },
      {
        $set: {
          newsletter: {
            ...DEFAULT_SETTINGS.newsletter,
            eyebrow: data.eyebrow,
            titleLead: data.titleLead,
            titleTail: data.titleTail,
            lead: data.lead,
            perks,
            finePrint: data.finePrint,
            successTitle: data.successTitle,
          },
          updatedAt: nowIso(),
        },
      },
      { upsert: true },
    )
  revalidateSite()
  revalidatePath('/admin/subscribers')
  return { ok: true }
}
