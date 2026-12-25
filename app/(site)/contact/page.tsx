import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock, Mail, MapPin, MessageCircle, Phone, TriangleAlert } from 'lucide-react'
import { getSettings } from '@/lib/data'
import { telLink, whatsappLink } from '@/lib/format'
import { ContactForm } from '@/components/site/ContactForm'
import { Reveal } from '@/components/site/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact & directions',
  description:
    'Call, email, message or visit Edge Automotive Hub. Workshop address, opening hours, WhatsApp, social links and a direct contact form.',
}

export default async function ContactPage() {
  const settings = await getSettings()
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings.mapQuery || settings.address,
  )}&output=embed`

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Contact</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line">Talk to</span>
            <span className="line">a human.</span>
          </h1>
          <p className="lead page-head__sub">
            No call centre, no scripts. Reach the workshop directly — or send a message and we will
            reply within one working day.
          </p>
          <div className="page-head__aside">
            <a className="btn btn-accent" href={telLink(settings.phone)}>
              <Phone size={17} aria-hidden="true" />
              Call {settings.phone}
            </a>
            <a
              className="btn btn-wa"
              href={whatsappLink(
                settings.whatsapp,
                `Hello ${settings.brandName}, I'd like to ask a question about my vehicle.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} aria-hidden="true" />
              WhatsApp us
            </a>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="shell form-layout">
          <Reveal>
            <ContactForm />
          </Reveal>

          <Reveal className="form-aside" delay={100} as="aside">
            <div className="info-card">
              <h2 className="info-card__title">Workshop details</h2>
              <div className="contact-info">
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">Address</p>
                    <p className="contact-row__val">{settings.address}</p>
                  </div>
                </div>
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <Phone size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">Workshop</p>
                    <p className="contact-row__val">
                      <a href={telLink(settings.phone)}>{settings.phone}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">Email</p>
                    <p className="contact-row__val">
                      <a href={`mailto:${settings.email}`}>{settings.email}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <Clock size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">Opening hours</p>
                    <p className="contact-row__sub">{settings.hours}</p>
                  </div>
                </div>
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <MessageCircle size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">WhatsApp</p>
                    <p className="contact-row__val">
                      <a
                        href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Message the workshop
                      </a>
                    </p>
                  </div>
                </div>
                <div className="contact-row">
                  <span className="contact-row__icon" aria-hidden="true">
                    <TriangleAlert size={18} />
                  </span>
                  <div>
                    <p className="contact-row__key">24/7 roadside line</p>
                    <p className="contact-row__val">
                      <a href={telLink(settings.emergencyPhone)}>{settings.emergencyPhone}</a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="map-frame">
                <iframe
                  title={`Map showing ${settings.brandName} at ${settings.address}`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
