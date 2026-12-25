import type { Metadata } from 'next'
import Link from 'next/link'
import { BellRing, MessageCircle, PhoneCall } from 'lucide-react'
import { getServices, getSettings, getVehicles } from '@/lib/data'
import { getDb } from '@/lib/db'
import { telLink, whatsappLink } from '@/lib/format'
import { getAccountUser } from '@/lib/session'
import { resolveGroup } from '@/lib/services'
import { BookForm } from '@/components/site/BookForm'
import { Reveal } from '@/components/site/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Book a service',
  description:
    'Choose a service, pick an open date and time, and reserve a workshop bay online. You get a reference code immediately and same-day confirmation by phone, WhatsApp or email.',
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>
}) {
  const [{ service: serviceParam }, settings, services, vehicles, account] = await Promise.all([
    searchParams,
    getSettings(),
    getServices(),
    getVehicles(),
    getAccountUser(),
  ])

  let prefill: { name?: string; email?: string; phone?: string } | undefined
  if (account) {
    prefill = { name: account.name, email: account.email, phone: '' }
    try {
      const last = await getDb()
        .collection('appointment')
        .findOne({ email: account.email.toLowerCase() }, { sort: { createdAt: -1 } })
      if (last?.phone) prefill.phone = String(last.phone)
    } catch {
      // Prefill is a convenience; booking still works without it.
    }
  }

  const serviceOptions = services.map((service) => ({
    id: service.id,
    slug: service.slug,
    title: service.title,
    startingPrice: service.startingPrice,
    duration: service.duration,
    popular: Boolean(service.popular),
    group: resolveGroup(service),
  }))
  const vehicleOptions = vehicles.map(({ id, make, model, yearFrom, yearTo, bodyType }) => ({
    id,
    make,
    model,
    yearFrom,
    yearTo,
    bodyType,
  }))

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Book a service</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line">Book a</span>
            <span className="line">service.</span>
          </h1>
          <p className="lead page-head__sub">
            Three quick steps: pick the job, choose an open slot, and tell us how to reach you. Year
            and email are optional — you will get a reference code straight away.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="shell form-layout">
          <Reveal>
            <BookForm
              services={serviceOptions}
              vehicles={vehicleOptions}
              booking={settings.booking}
              initialServiceSlug={serviceParam}
              whatsappNumber={settings.whatsapp}
              brandName={settings.brandName}
              prefill={prefill}
            />
          </Reveal>

          <Reveal className="form-aside" delay={100} as="aside">
            <div className="info-card">
              <h2 className="info-card__title">What happens next</h2>
              <ul className="info-card__list">
                <li>We check your slot and confirm the same working day.</li>
                <li>Drop the car off at the booked time — keys and a quick walk-around takes minutes.</li>
                <li>You get photos and a fixed-price quote in naira before any work starts.</li>
                <li>We road test the car and hand it back with a 12-month warranty.</li>
              </ul>
              <p className="info-card__text">{settings.booking.note}</p>
            </div>

            <div className="info-card">
              <h2 className="info-card__title">Want reminders?</h2>
              <p className="info-card__text">
                When you confirm a booking we ask to send notifications on this device. You will get
                a nudge when your slot is confirmed and a reminder 24 hours before.
              </p>
              <p className="info-card__text" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <BellRing size={16} aria-hidden="true" />
                <span>
                  Sign in to <Link href="/account" style={{ textDecoration: 'underline' }}>My garage</Link>{' '}
                  to track every booking, quote and service record in one place. Booking never
                  requires an account.
                </span>
              </p>
            </div>

            <div className="info-card info-card--ink">
              <h2 className="info-card__title">Rather talk to a person?</h2>
              <p className="info-card__text">
                Call during opening hours or send a WhatsApp — a technician answers between jobs.
              </p>
              <div className="info-card__list">
                <a href={telLink(settings.phone)}>
                  <PhoneCall size={14} aria-hidden="true" /> {settings.phone}
                </a>
                <a
                  href={whatsappLink(
                    settings.whatsapp,
                    `Hello ${settings.brandName} — I have a question about booking a service.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={14} aria-hidden="true" /> WhatsApp the workshop
                </a>
                <span>{settings.hoursShort}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
