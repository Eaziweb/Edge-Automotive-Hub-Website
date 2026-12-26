import type { Metadata } from 'next'
import { MessageCircle, PhoneCall } from 'lucide-react'
import { getSettings } from '@/lib/data'
import { telLink, whatsappLink } from '@/lib/format'
import { EmergencyForm } from '@/components/site/EmergencyForm'
import { PageHead } from '@/components/site/PageHead'
import { Reveal } from '@/components/site/Reveal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '24/7 roadside emergency help',
  description:
    'Broken down, flat tyre, dead battery or locked out? Request roadside assistance around the clock or call the dispatcher — a real person answers day or night.',
}

export default async function EmergencyPage() {
  const settings = await getSettings()
  const dispatcherTel = telLink(settings.emergencyPhone)

  return (
    <>
      <PageHead
        tone="emergency"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Roadside help' }]}
        title={
          <>
            <span className="line">Roadside,</span>
            <span className="line">right now.</span>
          </>
        }
        lead="Tell us where you are and what has happened. Requests land with our dispatcher the moment you send them, and we call you straight back."
        art={{ src: '/images/art-emergency.webp', alt: 'Illustration of a roadside technician with jumper cables beside a car with its bonnet open.' }}
      >
        <a className="btn btn-light btn-lg" href={dispatcherTel}>
          <PhoneCall size={18} aria-hidden="true" />
          Call {settings.emergencyPhone}
        </a>
        <a
          className="btn btn-on-ink btn-lg"
          href={whatsappLink(
            settings.whatsapp,
            `Hello ${settings.brandName}, I need emergency roadside assistance right now. My location is … and the problem is …`,
          )}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} aria-hidden="true" />
          WhatsApp roadside
        </a>
      </PageHead>

      <section className="section">
        <div className="shell form-layout">
          <Reveal>
            <EmergencyForm
              types={settings.emergency.types}
              dispatcherPhone={settings.emergencyPhone}
              dispatcherTel={dispatcherTel}
              whatsappHref={whatsappLink(
                settings.whatsapp,
                `Hello ${settings.brandName} — I need roadside help right now.`,
              )}
            />
          </Reveal>

          <Reveal className="form-aside" delay={100} as="aside">
            <div className="call-card on-ink">
              <p className="call-card__label">
                <span className="pulse-dot" aria-hidden="true" />
                Dispatcher · open 24/7
              </p>
              <a className="call-card__number" href={dispatcherTel}>
                {settings.emergencyPhone}
              </a>
              <p className="info-card__text" style={{ color: 'var(--on-ink-muted)' }}>
                {settings.emergencyNote}
              </p>
              <a className="btn btn-accent btn-sm" href={dispatcherTel}>
                <PhoneCall size={15} aria-hidden="true" />
                Call the dispatcher
              </a>
            </div>

            <div className="info-card">
              <h2 className="info-card__title">Stay safe first</h2>
              <ul className="info-card__list">
                <li>Pull as far off the road as you can and switch on hazard lights.</li>
                <li>If you are on a live lane, stay out of traffic and call emergency services.</li>
                <li>Wait behind the barrier if there is one, not in the car.</li>
                <li>Keep your phone charged and share your pinned location with us.</li>
              </ul>
            </div>

            <div className="info-card">
              <h2 className="info-card__title">What we can fix at the roadside</h2>
              <div className="tag-row">
                {settings.emergency.types.map((type) => (
                  <span className="tag" key={type}>
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
