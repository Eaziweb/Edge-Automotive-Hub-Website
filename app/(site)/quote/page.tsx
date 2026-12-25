import type { Metadata } from 'next'
import Link from 'next/link'
import { getServices, getSettings } from '@/lib/data'
import { isCloudinaryConfigured } from '@/lib/cloudinary'
import { telLink, whatsappLink } from '@/lib/format'
import { QuoteForm } from '@/components/site/QuoteForm'
import { Reveal } from '@/components/site/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Request a quote',
  description:
    'Send the vehicle details, describe the problem and add photos. Edge Automotive Hub replies with a fixed-price estimate, usually the same working day.',
}

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>
}) {
  const [{ service: serviceParam }, settings, services] = await Promise.all([
    searchParams,
    getSettings(),
    getServices(),
  ])
  const options = services.map(({ id, title }) => ({ id, title }))
  const initialServiceId = services.find((service) => service.slug === serviceParam)?.id
  const uploadsEnabled = isCloudinaryConfigured()

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Request a quote</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line display--outline">Request a</span>
            <span className="line">quote.</span>
          </h1>
          <p className="lead page-head__sub">{settings.quote.intro}</p>
        </div>
      </div>

      <section className="section">
        <div className="shell form-layout">
          <Reveal>
            <QuoteForm
              services={options}
              initialServiceId={initialServiceId}
              uploadsEnabled={uploadsEnabled}
              whatsappHref={whatsappLink(
                settings.whatsapp,
                `Hello ${settings.brandName} — I would like to send photos for a quote request.`,
              )}
            />
          </Reveal>

          <Reveal className="form-aside" delay={100} as="aside">
            <div className="info-card">
              <h2 className="info-card__title">How the estimate works</h2>
              <ul className="info-card__list">
                <li>Photos and your description are reviewed by a technician, not a salesperson.</li>
                <li>You receive a fixed-price estimate with parts and labour separated.</li>
                <li>If stripping the car down reveals more, we call before touching anything else.</li>
                <li>Estimates are valid for 30 days.</li>
              </ul>
              <p className="info-card__text">
                Prefer to book straight away? Head to{' '}
                <Link href="/book" style={{ textDecoration: 'underline' }}>
                  Book a service
                </Link>
                .
              </p>
            </div>
            <div className="info-card info-card--ink">
              <h2 className="info-card__title">Need an answer now?</h2>
              <p className="info-card__text">
                Call the workshop or send a WhatsApp message with a short video of the problem.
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
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
