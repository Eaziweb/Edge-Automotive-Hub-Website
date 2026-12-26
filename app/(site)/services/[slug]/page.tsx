import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, Check } from 'lucide-react'
import { getServiceBySlug, getServices, getSettings } from '@/lib/data'
import { clampText, telLink } from '@/lib/format'
import { isAssessment, priceLabel, resolveGroup } from '@/lib/services'
import { serviceWhatsAppMessage } from '@/lib/whatsapp'
import { Reveal } from '@/components/site/Reveal'
import { ServiceIndex } from '@/components/site/ServiceIndex'
import { CtaBand } from '@/components/site/CtaBand'
import { WhatsAppCTA } from '@/components/site/WhatsAppCTA'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service || !service.active) return { title: 'Service not found' }
  return {
    title: service.title,
    description: clampText(service.summary, 160),
    openGraph: {
      title: `${service.title} · Edge Automotive Hub`,
      description: clampText(service.summary, 200),
      images: service.image ? [{ url: service.image }] : undefined,
    },
  }
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service || !service.active) notFound()

  const [settings, services] = await Promise.all([getSettings(), getServices()])
  const emergency = resolveGroup(service) === 'Emergency'
  const sameCategory = services.filter(
    (item) => item.id !== service.id && item.category === service.category,
  )
  const featured = services.filter(
    (item) => item.id !== service.id && item.category !== service.category && item.featured,
  )
  const related = [...sameCategory, ...featured].slice(0, 3)

  return (
    <>
      <div className="page-head" style={{ paddingBottom: 0, borderBottom: 0 }}>
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/services">Services</Link>
              </li>
              <li aria-current="page">{service.title}</li>
            </ol>
          </nav>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 'clamp(10px, 2vw, 22px)' }}>
        <div className="shell">
          <div className={`detail-grid${emergency ? ' detail-grid--emergency' : ''}`}>
            <div>
              <p className="detail-kicker">
                {service.category}
                {service.popular ? <span className="svc__popular"> Popular</span> : null}
              </p>
              <h1 className="display detail-title">{service.title}</h1>
              <p className="detail-summary">{service.summary}</p>

              <div className="detail-meta">
                <div className="detail-meta__item">
                  <span className="detail-meta__key">Price</span>
                  <span className="detail-meta__val">
                    <span className={`price-pill${isAssessment(service) ? ' price-pill--assessment' : ''}`}>
                      {priceLabel(service)}
                    </span>
                  </span>
                </div>
                <div className="detail-meta__item">
                  <span className="detail-meta__key">Typical time</span>
                  <span className="detail-meta__val">{service.duration || 'Varies by vehicle'}</span>
                </div>
                <div className="detail-meta__item">
                  <span className="detail-meta__key">Warranty</span>
                  <span className="detail-meta__val">12 months / 12,000 km</span>
                </div>
              </div>

              {service.image ? (
                <div className="detail-media">
                  <Image
                    src={service.image}
                    alt={`${service.title} at ${settings.brandName}`}
                    fill
                    priority
                    sizes="(max-width: 960px) 100vw, 62vw"
                  />
                </div>
              ) : null}

              {service.description.length > 0 ? (
                <div className="detail-block">
                  <h2>What this covers</h2>
                  <div className="prose">
                    {service.description.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              ) : null}

              {service.highlights.length > 0 ? (
                <div className="detail-block">
                  <h2>What&apos;s included</h2>
                  <ul className="check-list">
                    {service.highlights.map((item, index) => (
                      <li key={index}>
                        <Check aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.suitableFor.length > 0 ? (
                <div className="detail-block">
                  <h2>Suited to</h2>
                  <div className="tag-row">
                    {service.suitableFor.map((item, index) => (
                      <span className="tag" key={index}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="detail-aside">
              <div className="booking-card">
                <p className="detail-kicker">Book this service</p>
                <h2 className="booking-card__title">
                  Reserve a bay for your {service.title.toLowerCase()}.
                </h2>
                <ul className="booking-card__list">
                  <li>Pick a date and time that suits you</li>
                  <li>Reference code and same-day confirmation</li>
                  <li>Fixed quote before any work begins</li>
                </ul>
                <div className="booking-card__actions">
                  <Link className="btn btn-accent btn-block" href={`/book?service=${service.slug}`}>
                    Book this service
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-ghost btn-block" href={`/quote?service=${service.slug}`}>
                    Request a quote
                  </Link>
                  <WhatsAppCTA
                    number={settings.whatsapp}
                    message={serviceWhatsAppMessage(settings, service.title)}
                    includeVehicle
                    className="btn btn-wa btn-block"
                    label={`WhatsApp the workshop about ${service.title}`}
                  >
                    WhatsApp a question
                  </WhatsAppCTA>
                </div>
                <p className="booking-card__note">
                  {settings.booking.note} Prefer to talk? Call{' '}
                  <a href={telLink(settings.phone)} style={{ textDecoration: 'underline' }}>
                    {settings.phone}
                  </a>
                  .
                </p>
              </div>
            </aside>
          </div>

          {related.length > 0 ? (
            <div style={{ marginTop: 'clamp(44px, 6vw, 76px)' }}>
              <Reveal className="section-head">
                <div>
                  <h2 className="display display-md section-head__title">Related services</h2>
                </div>
                <div className="section-head__aside">
                  <Link className="link-arrow" href="/services">
                    Full service index
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
              <Reveal>
                <ServiceIndex services={related} />
              </Reveal>
            </div>
          ) : null}
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
