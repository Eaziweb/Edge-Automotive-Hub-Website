import type { SiteSettings } from './types'

export const VEHICLE_STORAGE_KEY = 'edge-vehicle'

export interface WhatsAppContext {
  services?: { slug: string; title: string }[]
  vehicle?: string
}

function withVehicle(base: string, vehicle?: string) {
  const car = (vehicle || '').trim()
  return car ? `${base} I drive a ${car}.` : base
}

export function serviceWhatsAppMessage(
  settings: Pick<SiteSettings, 'brandName'>,
  serviceTitle: string,
  vehicle?: string,
) {
  return `${withVehicle(
    `Hello ${settings.brandName}, I'm interested in your ${serviceTitle} service.`,
    vehicle,
  )} Please provide more information, the cost and when I can bring the car in.`
}

export function bookingWhatsAppMessage(
  settings: Pick<SiteSettings, 'brandName'>,
  booking: { code?: string; serviceTitle?: string; date?: string; time?: string; vehicle?: string },
) {
  const parts = [
    `Hello ${settings.brandName}, I just booked a service${booking.code ? ` (ref ${booking.code})` : ''}.`,
  ]
  if (booking.serviceTitle) parts.push(`Service: ${booking.serviceTitle}.`)
  if (booking.date || booking.time) parts.push(`When: ${[booking.date, booking.time].filter(Boolean).join(' · ')}.`)
  if (booking.vehicle) parts.push(`Vehicle: ${booking.vehicle}.`)
  parts.push('Please confirm my slot.')
  return parts.join(' ')
}

export function pageWhatsAppMessage(
  settings: SiteSettings,
  pathname: string,
  context: WhatsAppContext = {},
) {
  const vehicle = context.vehicle
  const serviceMatch = pathname.match(/^\/services\/([^/?#]+)/)
  if (serviceMatch) {
    const slug = decodeURIComponent(serviceMatch[1])
    const title = context.services?.find((service) => service.slug === slug)?.title
    if (title) return serviceWhatsAppMessage(settings, title, vehicle)
    return withVehicle(
      `Hello ${settings.brandName}, I'm interested in one of your services.`,
      vehicle,
    ) + ' Please provide more information.'
  }

  switch (true) {
    case pathname === '/services':
      return withVehicle(
        `Hello ${settings.brandName}, I need help choosing the right service for my car.`,
        vehicle,
      ) + ' What do you recommend?'
    case pathname.startsWith('/book'):
      return withVehicle(
        `Hello ${settings.brandName}, I have a question about booking a service.`,
        vehicle,
      ) + ' When is the next available slot?'
    case pathname.startsWith('/quote'):
      return withVehicle(
        `Hello ${settings.brandName}, I would like to request a quotation for my vehicle.`,
        vehicle,
      ) + ' I can send photos of the problem.'
    case pathname.startsWith('/emergency'):
      return `Hello ${settings.brandName}, I need emergency roadside assistance right now. My location is … and the problem is …`
    case pathname.startsWith('/vehicles'):
      return withVehicle(
        `Hello ${settings.brandName}, do you service my vehicle?`,
        vehicle,
      ) + ' Please let me know.'
    case pathname.startsWith('/account'):
      return withVehicle(
        `Hello ${settings.brandName}, I have a question about my booking or quote.`,
        vehicle,
      )
    case pathname.startsWith('/about'):
      return `Hello ${settings.brandName}, I'd like to know more about the workshop and your warranty.`
    case pathname.startsWith('/contact'):
      return withVehicle(
        `Hello ${settings.brandName}, I'd like to ask a question.`,
        vehicle,
      )
    default:
      return settings.whatsappMessage || `Hello ${settings.brandName} — I'd like to ask about a repair for my vehicle.`
  }
}
