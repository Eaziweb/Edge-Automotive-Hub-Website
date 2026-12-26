import { cache } from 'react'
import { ensureSeeded, getDb } from './db'
import { DEFAULT_SETTINGS } from './defaults'
import { todayStr } from './slots'
import type {
  AdminUser,
  Appointment,
  AppointmentStatus,
  ContactMessage,
  EmergencyRequest,
  Faq,
  Quote,
  Review,
  Service,
  SiteSettings,
  Vehicle,
} from './types'
import { isAdminModule } from './admin-modules'

type RawDoc = Record<string, unknown> & { _id: unknown }

function toEntity<T>(doc: RawDoc): T & { id: string } {
  const { _id, ...rest } = doc
  return { ...(rest as T), id: String(_id) }
}

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === 'string' ? value : ''
}

function mergeSettings(stored: Record<string, unknown> | null): SiteSettings {
  const value = (stored ?? {}) as Partial<SiteSettings>
  return {
    ...DEFAULT_SETTINGS,
    ...value,
    socials: { ...DEFAULT_SETTINGS.socials, ...(value.socials ?? {}) },
    hero: { ...DEFAULT_SETTINGS.hero, ...(value.hero ?? {}) },
    about: { ...DEFAULT_SETTINGS.about, ...(value.about ?? {}) },
    cta: { ...DEFAULT_SETTINGS.cta, ...(value.cta ?? {}) },
    seo: { ...DEFAULT_SETTINGS.seo, ...(value.seo ?? {}) },
    booking: { ...DEFAULT_SETTINGS.booking, ...(value.booking ?? {}) },
    newsletter: {
      ...DEFAULT_SETTINGS.newsletter,
      ...(value.newsletter ?? {}),
      perks:
        Array.isArray(value.newsletter?.perks) && value.newsletter.perks.length > 0
          ? value.newsletter.perks
          : DEFAULT_SETTINGS.newsletter.perks,
    },
    emergency: { ...DEFAULT_SETTINGS.emergency, ...(value.emergency ?? {}) },
    quote: { ...DEFAULT_SETTINGS.quote, ...(value.quote ?? {}) },
    marquee: value.marquee ?? DEFAULT_SETTINGS.marquee,
    stats: value.stats ?? DEFAULT_SETTINGS.stats,
    why: value.why ?? DEFAULT_SETTINGS.why,
    steps: value.steps ?? DEFAULT_SETTINGS.steps,
  }
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  await ensureSeeded()
  const doc = await getDb().collection('settings').findOne({ _id: 'site' as never })
  return mergeSettings((doc ?? null) as Record<string, unknown> | null)
})

export const getServices = cache(async (options?: { includeInactive?: boolean }): Promise<Service[]> => {
  await ensureSeeded()
  const filter = options?.includeInactive ? {} : { active: { $ne: false } }
  const docs = await getDb()
    .collection('service')
    .find(filter)
    .sort({ order: 1, createdAt: 1 })
    .toArray()
  return docs.map((doc) => toEntity<Service>(doc as RawDoc))
})

export const getServiceBySlug = cache(async (slug: string): Promise<Service | null> => {
  await ensureSeeded()
  const doc = await getDb().collection('service').findOne({ slug })
  return doc ? toEntity<Service>(doc as RawDoc) : null
})

export const getVehicles = cache(async (options?: { includeInactive?: boolean }): Promise<Vehicle[]> => {
  await ensureSeeded()
  const filter = options?.includeInactive ? {} : { active: { $ne: false } }
  const docs = await getDb()
    .collection('vehicle')
    .find(filter)
    .sort({ order: 1, createdAt: 1 })
    .toArray()
  return docs.map((doc) => toEntity<Vehicle>(doc as RawDoc))
})

export const getReviews = cache(async (options?: { all?: boolean }): Promise<Review[]> => {
  await ensureSeeded()
  const docs = await getDb()
    .collection('review')
    .find({})
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .toArray()
  const reviews = docs.map((doc) => toEntity<Review>(doc as RawDoc))
  if (options?.all) return reviews

  // The bundled sample testimonials fill the homepage until the workshop
  // publishes its own. Once any real review exists, the samples step aside
  // completely — including when the real ones are hidden for the moment.
  const real = reviews.filter((review) => review.seed !== true)
  const source = real.length > 0 ? real : reviews
  return source.filter((review) => review.published !== false)
})

export const getFaqs = cache(async (options?: { all?: boolean }): Promise<Faq[]> => {
  await ensureSeeded()
  const filter = options?.all ? {} : { active: { $ne: false } }
  const docs = await getDb().collection('faq').find(filter).sort({ order: 1 }).toArray()
  return docs.map((doc) => toEntity<Faq>(doc as RawDoc))
})

export async function getAppointments(): Promise<Appointment[]> {
  await ensureSeeded()
  const docs = await getDb().collection('appointment').find({}).sort({ createdAt: -1 }).limit(500).toArray()
  return docs.map((doc) => toEntity<Appointment>(doc as RawDoc))
}

export async function getQuotes(): Promise<Quote[]> {
  await ensureSeeded()
  const docs = await getDb().collection('quote').find({}).sort({ createdAt: -1 }).limit(500).toArray()
  return docs.map((doc) => toEntity<Quote>(doc as RawDoc))
}

export async function getEmergencyRequests(): Promise<EmergencyRequest[]> {
  await ensureSeeded()
  const docs = await getDb().collection('emergency').find({}).sort({ createdAt: -1 }).limit(500).toArray()
  return docs.map((doc) => toEntity<EmergencyRequest>(doc as RawDoc))
}

export async function getMessages(): Promise<ContactMessage[]> {
  await ensureSeeded()
  const docs = await getDb().collection('message').find({}).sort({ createdAt: -1 }).limit(500).toArray()
  return docs.map((doc) => toEntity<ContactMessage>(doc as RawDoc))
}

export async function getAdmins(): Promise<AdminUser[]> {
  await ensureSeeded()
  const docs = await getDb().collection('user').find({}).sort({ createdAt: 1 }).toArray()
  return docs.map((doc) => ({
    id: String(doc._id),
    name: String(doc.name ?? ''),
    email: String(doc.email ?? ''),
    role: doc.role === 'superadmin' ? 'superadmin' : 'admin',
    permissions: Array.isArray(doc.permissions) ? doc.permissions.filter(isAdminModule) : [],
    active: doc.active !== false,
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  }))
}

export interface DashboardStats {
  pendingAppointments: number
  todayAppointments: number
  newQuotes: number
  newEmergency: number
  unreadMessages: number
  activeServices: number
  vehicles: number
  publishedReviews: number
  teamMembers: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await ensureSeeded()
  const db = getDb()
  const [
    pendingAppointments,
    todayAppointments,
    newQuotes,
    newEmergency,
    unreadMessages,
    activeServices,
    vehicles,
    publishedSampleReviews,
    publishedRealReviews,
    anyRealReview,
    teamMembers,
  ] = await Promise.all([
    db.collection('appointment').countDocuments({ status: 'pending' }),
    db.collection('appointment').countDocuments({ date: todayStr(), status: { $nin: ['cancelled'] } }),
    db.collection('quote').countDocuments({ status: 'new' }),
    db.collection('emergency').countDocuments({ status: 'new' }),
    db.collection('message').countDocuments({ read: { $ne: true } }),
    db.collection('service').countDocuments({ active: { $ne: false } }),
    db.collection('vehicle').countDocuments({ active: { $ne: false } }),
    db.collection('review').countDocuments({ seed: true, published: { $ne: false } }),
    db.collection('review').countDocuments({ seed: { $ne: true }, published: { $ne: false } }),
    db.collection('review').countDocuments({ seed: { $ne: true } }),
    db.collection('user').countDocuments({}),
  ])
  return {
    pendingAppointments,
    todayAppointments,
    newQuotes,
    newEmergency,
    unreadMessages,
    activeServices,
    vehicles,
    publishedReviews: anyRealReview > 0 ? publishedRealReviews : publishedSampleReviews,
    teamMembers,
  }
}

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
]
