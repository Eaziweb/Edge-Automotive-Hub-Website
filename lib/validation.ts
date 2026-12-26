import { z } from 'zod'

const phonePattern = /^[+().\s0-9-]{7,22}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const trimmed = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, message)

const optionalEmail = z
  .string()
  .trim()
  .max(160)
  .refine((value) => value === '' || emailPattern.test(value), 'Enter a valid email address')
  .optional()
  .default('')

export const appointmentInputSchema = z.object({
  name: trimmed(2, 80, 'Enter your full name'),
  email: optionalEmail,
  phone: z.string().trim().regex(phonePattern, 'Enter a valid phone number'),
  serviceId: z.string().trim().min(1, 'Choose a service'),
  vehicleMake: trimmed(1, 40, 'Enter the vehicle make'),
  vehicleModel: trimmed(1, 40, 'Enter the vehicle model'),
  vehicleYear: z
    .string()
    .trim()
    .refine((value) => value === '' || /^(19|20)\d{2}$/.test(value), 'Enter a four-digit year')
    .optional()
    .default(''),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  time: z.string().trim().regex(/^\d{2}:\d{2}$/, 'Choose a time'),
  notes: z.string().trim().max(1200, 'Keep notes under 1200 characters').optional().default(''),
})

export const subscriberInputSchema = z.object({
  name: trimmed(2, 80, 'Enter your first name'),
  email: z.string().trim().max(160).regex(emailPattern, 'Enter a valid email address'),
})

export const customerVehicleSchema = z.object({
  id: z.string().optional(),
  make: trimmed(1, 40, 'Add the make'),
  model: trimmed(1, 40, 'Add the model'),
  year: z
    .string()
    .trim()
    .max(4)
    .refine((value) => value === '' || /^(19|20)\d{2}$/.test(value), 'Use a four-digit year')
    .optional()
    .default(''),
  plate: z.string().trim().max(20).optional().default(''),
  notes: z.string().trim().max(300).optional().default(''),
})

export const quoteInputSchema = z.object({
  name: trimmed(2, 80, 'Enter your full name'),
  email: z.email('Enter a valid email address').max(160),
  phone: z.string().trim().regex(phonePattern, 'Enter a valid phone number'),
  vehicle: trimmed(2, 120, 'Tell us the vehicle make, model and year'),
  serviceId: z.string().trim().max(80).optional().default(''),
  description: trimmed(10, 2000, 'Describe the problem in at least 10 characters'),
  photos: z
    .array(z.string().trim().max(600).refine((value) => value.startsWith('https://res.cloudinary.com/'), 'Invalid photo'))
    .max(4, 'Up to 4 photos are allowed')
    .optional()
    .default([]),
})

export const emergencyInputSchema = z.object({
  name: trimmed(2, 80, 'Enter your name'),
  phone: z.string().trim().regex(phonePattern, 'Enter a valid phone number'),
  location: trimmed(4, 240, 'Tell us where you are'),
  lat: z.number().min(-90).max(90).nullable().optional().default(null),
  lng: z.number().min(-180).max(180).nullable().optional().default(null),
  vehicle: z.string().trim().max(120).optional().default(''),
  assistance: trimmed(2, 80, 'Choose the kind of help you need'),
  description: z.string().trim().max(1200).optional().default(''),
})

export const messageInputSchema = z.object({
  name: trimmed(2, 80, 'Enter your name'),
  email: z.email('Enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .max(22)
    .refine((value) => value === '' || phonePattern.test(value), 'Enter a valid phone number')
    .optional()
    .default(''),
  subject: trimmed(2, 120, 'Add a subject'),
  message: trimmed(10, 2000, 'Write at least 10 characters'),
})

const optionalString = (max: number) => z.string().trim().max(max).optional().default('')

// Images must come from Cloudinary uploads or the bundled /images folder, so the
// Next.js image optimizer never receives an arbitrary remote URL.
const imageRef = () =>
  z
    .string()
    .trim()
    .max(600)
    .refine(
      (value) =>
        value === '' ||
        value.startsWith('/images/') ||
        value.startsWith('https://res.cloudinary.com/'),
      'Use an uploaded image or a /images/… path.',
    )
    .optional()
    .default('')

export const serviceInputSchema = z.object({
  id: z.string().optional(),
  title: trimmed(2, 80, 'Add a title'),
  category: trimmed(2, 80, 'Add a category'),
  group: z.enum(['', 'Diagnostics', 'Repairs', 'Maintenance', 'Emergency']).optional().default(''),
  icon: z.string().trim().max(40).optional().default('diagnostics'),
  summary: trimmed(10, 400, 'Add a short summary'),
  description: z.array(z.string().trim().max(2500)).max(12).optional().default([]),
  image: imageRef(),
  startingPrice: optionalString(60),
  duration: optionalString(60),
  highlights: z.array(z.string().trim().max(200)).max(12).optional().default([]),
  suitableFor: z.array(z.string().trim().max(120)).max(12).optional().default([]),
  featured: z.boolean().optional().default(false),
  popular: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(50),
})

export const vehicleInputSchema = z.object({
  id: z.string().optional(),
  make: trimmed(1, 60, 'Add the make'),
  model: trimmed(1, 60, 'Add the model'),
  bodyType: trimmed(1, 40, 'Add the body type'),
  yearFrom: z.coerce.number().int().min(1950).max(2100),
  yearTo: z.coerce.number().int().min(1950).max(2100),
  image: imageRef(),
  note: optionalString(240),
  active: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(50),
})

export const reviewInputSchema = z.object({
  id: z.string().optional(),
  name: trimmed(2, 80, 'Add the reviewer name'),
  vehicle: optionalString(80),
  service: optionalString(80),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  quote: trimmed(10, 800, 'Add the review text'),
  date: z.string().trim().max(20).optional().default(''),
  featured: z.boolean().optional().default(true),
  published: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(50),
})

export const faqInputSchema = z.object({
  id: z.string().optional(),
  question: trimmed(4, 200, 'Add a question'),
  answer: trimmed(10, 2000, 'Add an answer'),
  active: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(50),
})

export const newsletterSettingsSchema = z.object({
  eyebrow: optionalString(80),
  titleLead: trimmed(1, 80, 'Add the first line of the heading'),
  titleTail: trimmed(1, 120, 'Add the second line of the heading'),
  lead: trimmed(10, 600, 'Add a short introduction'),
  perks: z.array(z.string().trim().min(1).max(100)).min(1, 'Add at least one benefit').max(8),
  finePrint: optionalString(200),
  successTitle: optionalString(80),
})

export const adminSubscriberSchema = z.object({
  id: z.string().optional(),
  name: trimmed(2, 80, 'Add the subscriber name'),
  email: z.string().trim().max(160).regex(emailPattern, 'Enter a valid email address'),
  source: optionalString(40),
  active: z.boolean().optional().default(true),
})

export const adminSubscriberImportSchema = z.object({
  source: optionalString(40),
  rows: z
    .array(
      z.object({
        name: z.string().trim().max(80).optional().default(''),
        email: z.string().trim().max(160),
      }),
    )
    .min(1, 'Paste at least one name and email')
    .max(2000, 'Import up to 2000 people at a time'),
})

export const campaignInputSchema = z.object({
  id: z.string().optional(),
  subject: trimmed(3, 140, 'Add a subject line'),
  preview: optionalString(160),
  body: trimmed(20, 20000, 'Write at least 20 characters'),
})

export const adminCreateSchema = z.object({
  name: trimmed(2, 80, 'Enter the admin name'),
  email: z.email('Enter a valid email address').max(160),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
  role: z.enum(['admin', 'superadmin']),
  permissions: z.array(z.string()).optional().default([]),
  active: z.boolean().optional().default(true),
})

export const adminUpdateSchema = z.object({
  id: z.string().min(1),
  name: trimmed(2, 80, 'Enter the admin name'),
  role: z.enum(['admin', 'superadmin']),
  permissions: z.array(z.string()).optional().default([]),
  active: z.boolean().optional().default(true),
  password: z
    .string()
    .max(128)
    .refine((value) => value === '' || value.length >= 10, 'Password must be at least 10 characters')
    .optional()
    .default(''),
})

export const settingsSchema = z.object({
  brandName: trimmed(1, 80, 'Add the brand name'),
  brandSub: optionalString(120),
  logo: imageRef(),
  tagline: optionalString(240),
  announcement: optionalString(240),
  phone: optionalString(40),
  email: optionalString(160),
  address: optionalString(240),
  hoursShort: optionalString(120),
  hours: optionalString(600),
  mapQuery: optionalString(240),
  whatsapp: optionalString(40),
  whatsappMessage: optionalString(400),
  socials: z.object({
    instagram: optionalString(300),
    facebook: optionalString(300),
    tiktok: optionalString(300),
    x: optionalString(300),
    youtube: optionalString(300),
  }),
  emergencyPhone: optionalString(40),
  emergencyNote: optionalString(500),
  hero: z.object({
    eyebrow: optionalString(120),
    thinLine: trimmed(1, 60, 'Add the first hero line'),
    thickLine: trimmed(1, 60, 'Add the second hero line'),
    lead: optionalString(600),
    image: imageRef(),
    detailImage: imageRef(),
    badgeTitle: optionalString(80),
    badgeText: optionalString(300),
    ratingValue: optionalString(20),
    ratingNote: optionalString(120),
  }),
  marquee: z.array(z.string().trim().min(1).max(80)).max(24),
  stats: z.array(z.object({ value: z.string().trim().max(20), label: z.string().trim().max(80) })).max(8),
  why: z.array(z.object({ title: z.string().trim().max(120), body: z.string().trim().max(500) })).max(8),
  steps: z.array(z.object({ title: z.string().trim().max(120), body: z.string().trim().max(500) })).max(6),
  about: z.object({
    title: optionalString(200),
    body: z.array(z.string().trim().max(2000)).max(8),
    image: imageRef(),
    mission: optionalString(500),
  }),
  cta: z.object({ title: optionalString(120), body: optionalString(400) }),
  seo: z.object({ title: optionalString(120), description: optionalString(400) }),
  booking: z.object({
    openDays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
    openTime: z.string().regex(/^\d{2}:\d{2}$/),
    closeTime: z.string().regex(/^\d{2}:\d{2}$/),
    slotMinutes: z.coerce.number().int().min(15).max(240),
    capacity: z.coerce.number().int().min(1).max(20),
    leadHours: z.coerce.number().int().min(0).max(168),
    note: optionalString(300),
    popularTitle: optionalString(60),
  }),
  emergency: z.object({
    intro: optionalString(600),
    image: imageRef(),
    types: z.array(z.string().trim().min(1).max(80)).max(16),
  }),
  quote: z.object({ intro: optionalString(600) }),
})

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Please check the highlighted fields.'
}

export function flattenIssues(error: z.ZodError) {
  const output: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.')
    if (key && !output[key]) output[key] = issue.message
  }
  return output
}
