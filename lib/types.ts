export type Role = 'superadmin' | 'admin' | 'customer'

export type AdminModule =
  | 'appointments'
  | 'services'
  | 'vehicles'
  | 'quotes'
  | 'emergency'
  | 'reviews'
  | 'faqs'
  | 'messages'
  | 'subscribers'
  | 'content'

export type ServiceGroup = 'Diagnostics' | 'Repairs' | 'Maintenance' | 'Emergency'

export type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
export type QuoteStatus = 'new' | 'reviewing' | 'quoted' | 'accepted' | 'declined' | 'closed'
export type EmergencyStatus = 'new' | 'dispatched' | 'resolved' | 'cancelled'

export interface BaseEntity {
  id: string
  createdAt?: string
  updatedAt?: string
}

export interface Service extends BaseEntity {
  slug: string
  title: string
  category: string
  group?: ServiceGroup
  icon: string
  summary: string
  description: string[]
  image: string
  startingPrice: string
  duration: string
  highlights: string[]
  suitableFor: string[]
  featured: boolean
  popular?: boolean
  active: boolean
  order: number
}

export interface Vehicle extends BaseEntity {
  slug: string
  make: string
  model: string
  bodyType: string
  yearFrom: number
  yearTo: number
  image: string
  note: string
  active: boolean
  order: number
}

export interface Review extends BaseEntity {
  name: string
  vehicle: string
  service: string
  rating: number
  quote: string
  date: string
  featured: boolean
  published: boolean
  order: number
  /** True for the bundled starter testimonials, which give way as soon as real reviews exist. */
  seed?: boolean
}

export interface Faq extends BaseEntity {
  question: string
  answer: string
  active: boolean
  order: number
}

export interface Appointment extends BaseEntity {
  code: string
  userId?: string
  name: string
  email: string
  phone: string
  serviceId: string
  serviceTitle: string
  vehicleMake: string
  vehicleModel: string
  vehicleYear: string
  date: string
  time: string
  notes: string
  status: AppointmentStatus
  adminNotes: string
  reminderSentAt?: string
}

export interface Quote extends BaseEntity {
  code: string
  userId?: string
  name: string
  email: string
  phone: string
  vehicle: string
  serviceId: string
  serviceTitle: string
  description: string
  photos: string[]
  status: QuoteStatus
  estimate: string
  estimateNotes: string
}

export interface EmergencyRequest extends BaseEntity {
  code: string
  name: string
  phone: string
  location: string
  lat: number | null
  lng: number | null
  vehicle: string
  assistance: string
  description: string
  status: EmergencyStatus
}

export interface ContactMessage extends BaseEntity {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  read: boolean
}

export interface Subscriber extends BaseEntity {
  name: string
  email: string
  source: string
  active: boolean
  unsubscribeToken?: string
}

export type CampaignStatus = 'draft' | 'sending' | 'sent'
export type CampaignRecipientStatus = 'pending' | 'sent' | 'failed'

export interface CampaignRecipient {
  email: string
  name: string
  status: CampaignRecipientStatus
  error?: string
  sentAt?: string
}

export interface NewsletterCampaign extends BaseEntity {
  subject: string
  preview: string
  body: string
  status: CampaignStatus
  recipients: CampaignRecipient[]
  sentAt?: string
  createdBy: string
}

export interface NewsletterSettings {
  eyebrow: string
  titleLead: string
  titleTail: string
  lead: string
  perks: string[]
  finePrint: string
  successTitle: string
}

export interface CustomerVehicle extends BaseEntity {
  userId: string
  make: string
  model: string
  year: string
  plate: string
  notes: string
}

export interface AppNotification extends BaseEntity {
  userId: string
  email: string
  title: string
  body: string
  href: string
  read: boolean
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: Role
  permissions: AdminModule[]
  active: boolean
  createdAt: string
  updatedAt?: string
}

export interface HeroSettings {
  eyebrow: string
  thinLine: string
  thickLine: string
  lead: string
  image: string
  detailImage: string
  badgeTitle: string
  badgeText: string
  ratingValue: string
  ratingNote: string
}

export interface BookingSettings {
  openDays: number[]
  openTime: string
  closeTime: string
  slotMinutes: number
  capacity: number
  leadHours: number
  note: string
  popularTitle: string
}

export interface SiteSettings {
  brandName: string
  brandSub: string
  logo: string
  tagline: string
  announcement: string
  phone: string
  email: string
  address: string
  hoursShort: string
  hours: string
  mapQuery: string
  whatsapp: string
  whatsappMessage: string
  socials: {
    instagram: string
    facebook: string
    tiktok: string
    x: string
    youtube: string
  }
  emergencyPhone: string
  emergencyNote: string
  hero: HeroSettings
  marquee: string[]
  stats: { value: string; label: string }[]
  why: { title: string; body: string }[]
  steps: { title: string; body: string }[]
  about: {
    title: string
    body: string[]
    image: string
    mission: string
  }
  cta: {
    title: string
    body: string
  }
  seo: {
    title: string
    description: string
  }
  booking: BookingSettings
  newsletter: NewsletterSettings
  emergency: {
    intro: string
    image: string
    types: string[]
  }
  quote: {
    intro: string
  }
}
