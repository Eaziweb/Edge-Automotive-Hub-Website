import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, PhoneCall } from 'lucide-react'
import { Reveal } from './Reveal'
import { telLink } from '@/lib/format'
import type { SiteSettings } from '@/lib/types'

export function EmergencyBand({ settings }: { settings: SiteSettings }) {
  return (
    <section className="emergency-band on-ink" aria-labelledby="emergency-title">
      {settings.emergency.image ? (
        <div className="emergency-band__bg" aria-hidden="true">
          <Image src={settings.emergency.image} alt="" fill sizes="100vw" />
        </div>
      ) : null}

      <div className="shell">
        <Reveal className="emergency-band__content">
          <p className="emergency-band__flag">
            <span className="pulse-dot" aria-hidden="true" />
            24/7 emergency &amp; recovery
          </p>
          <h2 className="emergency-band__title display display-lg" id="emergency-title">
            <span className="display--outline">Broken down?</span>
            <span>We&apos;re already moving.</span>
          </h2>
          <p className="emergency-band__lead">{settings.emergency.intro}</p>
          <div className="emergency-band__actions">
            <a className="btn btn-accent btn-lg" href={telLink(settings.emergencyPhone)}>
              <PhoneCall size={18} aria-hidden="true" />
              Call {settings.emergencyPhone}
            </a>
            <Link className="btn btn-on-ink btn-lg" href="/emergency">
              Request roadside help
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <p className="emergency-band__lead" style={{ marginTop: 22, maxWidth: '52ch' }}>
            {settings.emergencyNote}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
