import type { Metadata } from 'next'
import Link from 'next/link'
import { getServices, getSettings, getVehicles } from '@/lib/data'
import { telLink, whatsappLink } from '@/lib/format'
import { BookForm } from '@/components/site/BookForm'
import { Reveal } from '@/components/site/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Book a service',
  description:
    'Choose a service, pick an open date and time, and reserve a workshop bay online. You get a reference code immediately and same-day confirmation.',
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>
}) {
  const [{ service: serviceParam }, settings, services, vehicles] = await Promise.all([
    searchParams,
    getSettings(),
    getServices(),
    getVehicles(),
  ])

  const serviceOptions = services.map(({ id, slug, title, startingPrice, duration }) => ({
    id,
    slug,
    title,
    startingPrice,
    duration,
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
            <span className="line display--outline">Book a</span>
            <span className="line">service.</span>
          </h1>
          <p className="lead page-head__sub">
            Three quick steps: pick the job, choose an open slot, and tell us how to reach you. You
            will get a reference code straight away.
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
              whatsappHref={whatsappLink(
                settings.whatsapp,
                `Hello ${settings.brandName} — I have a question about a booking.`,
              )}
            />
          </Reveal>

          <Reveal className="form-aside" delay={100} as="aside">
            <div className="info-card">
              <h2 className="info-card__title">What happens next</h2>
              <ul className="info-card__list">
                <li>We check your slot and confirm the same working day.</li>
                <li>Drop the car off at the booked time — keys and a quick walk-around takes minutes.</li>
                <li>You get photos and a fixed-price quote before any work starts.</li>
                <li>We road test the car and hand it back with a 12-month warranty.</li>
              </ul>
              <p className="info-card__text">{settings.booking.note}</p>
            </div>
            <div className="info-card info-card--ink">
              <h2 className="info-card__title">Rather talk to a person?</h2>
              <p className="info-card__text">
                Call during opening hours or send a WhatsApp — a technician answers between jobs.
              </p>
              <div className="info-card__list">
                <a href={telLink(settings.phone)}>{settings.phone}</a>
                <a
                  href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp the workshop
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
