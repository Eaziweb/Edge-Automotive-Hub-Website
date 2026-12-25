import Link from 'next/link'
import { ArrowUpRight, PhoneCall, Siren, Timer } from 'lucide-react'
import { Reveal } from './Reveal'
import { WhatsAppCTA } from './WhatsAppCTA'
import { telLink } from '@/lib/format'
import type { SiteSettings } from '@/lib/types'

export function EmergencyBand({ settings }: { settings: SiteSettings }) {
  const message = `Hello ${settings.brandName}, I need emergency roadside help right now. My location is … and the problem is …`

  return (
    <section className="emergency-band" aria-labelledby="emergency-title">
      <div className="shell emergency-band__inner">
        <Reveal className="emergency-band__content">
          <p className="emergency-band__flag">
            <span className="emergency-band__beacon" aria-hidden="true" />
            <Siren size={16} aria-hidden="true" />
            24/7 emergency &amp; recovery
          </p>
          <h2 className="emergency-band__title" id="emergency-title">
            <span>Broken down?</span>
            <span className="emergency-band__accent">We&apos;re already moving.</span>
          </h2>
          <p className="emergency-band__lead">{settings.emergency.intro}</p>
          <div className="emergency-band__actions">
            <a className="btn btn-danger btn-lg" href={telLink(settings.emergencyPhone)}>
              <PhoneCall size={18} aria-hidden="true" />
              Call {settings.emergencyPhone}
            </a>
            <WhatsAppCTA
              number={settings.whatsapp}
              message={message}
              className="btn btn-wa btn-lg"
              label="WhatsApp for roadside help"
            >
              WhatsApp roadside
            </WhatsAppCTA>
            <Link className="btn btn-emergency-ghost btn-lg" href="/emergency">
              Request roadside help
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <p className="emergency-band__note">{settings.emergencyNote}</p>
        </Reveal>

        <Reveal className="emergency-band__aside" delay={120}>
          <div className="emergency-card">
            <p className="emergency-card__row">
              <Timer size={17} aria-hidden="true" />
              <span>Typical response</span>
              <strong>30–45 min</strong>
            </p>
            <p className="emergency-card__row">
              <Siren size={17} aria-hidden="true" />
              <span>Dispatcher</span>
              <strong>24/7 · every day</strong>
            </p>
            <p className="emergency-card__big">{settings.emergencyPhone}</p>
            <p className="emergency-card__caption">One call. A real person answers.</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
