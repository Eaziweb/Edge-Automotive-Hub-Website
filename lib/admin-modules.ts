import type { AdminModule } from './types'

export type { AdminModule }

export interface AdminModuleInfo {
  key: AdminModule
  label: string
  path: string
  blurb: string
}

export const ADMIN_MODULES: AdminModuleInfo[] = [
  {
    key: 'appointments',
    label: 'Appointments',
    path: '/admin/appointments',
    blurb: 'Bookings, statuses, reschedules and workshop notes',
  },
  {
    key: 'services',
    label: 'Services',
    path: '/admin/services',
    blurb: 'Catalogue entries, pricing, imagery and visibility',
  },
  {
    key: 'vehicles',
    label: 'Vehicles',
    path: '/admin/vehicles',
    blurb: 'Car makes and models shown on the site and in booking',
  },
  {
    key: 'quotes',
    label: 'Quote requests',
    path: '/admin/quotes',
    blurb: 'Review problems, add estimates and track decisions',
  },
  {
    key: 'emergency',
    label: 'Roadside requests',
    path: '/admin/emergency',
    blurb: 'Incoming emergency call-outs and dispatch status',
  },
  {
    key: 'reviews',
    label: 'Reviews',
    path: '/admin/reviews',
    blurb: 'Customer testimonials shown on the homepage',
  },
  {
    key: 'faqs',
    label: 'FAQs',
    path: '/admin/faqs',
    blurb: 'Questions and answers shown on the homepage',
  },
  {
    key: 'messages',
    label: 'Messages',
    path: '/admin/messages',
    blurb: 'Contact form enquiries sent from the site',
  },
  {
    key: 'subscribers',
    label: 'Newsletter',
    path: '/admin/subscribers',
    blurb: 'Subscribers, campaigns and the homepage sign-up section',
  },
  {
    key: 'content',
    label: 'Site content',
    path: '/admin/content',
    blurb: 'Brand, hero, contact details, socials, booking rules',
  },
]

export const MODULE_KEYS: AdminModule[] = ADMIN_MODULES.map((m) => m.key)

export function moduleInfo(key: AdminModule): AdminModuleInfo {
  return ADMIN_MODULES.find((m) => m.key === key) ?? ADMIN_MODULES[0]
}

export function isAdminModule(value: unknown): value is AdminModule {
  return typeof value === 'string' && (MODULE_KEYS as string[]).includes(value)
}
