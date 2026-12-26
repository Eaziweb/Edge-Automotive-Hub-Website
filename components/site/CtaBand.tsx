import Link from 'next/link'
import { ArrowUpRight, PhoneCall } from 'lucide-react'
import { Reveal } from './Reveal'
import { WhatsAppCTA } from './WhatsAppCTA'
import { telLink } from '@/lib/format'
import { t, type LangCode } from '@/lib/i18n'
import type { SiteSettings } from '@/lib/types'

const SPOKES = [0, 72, 144, 216, 288]

function RollingWheel() {
  return (
    <div className="cta-band__stage" aria-hidden="true">
      <div className="cta-tyre">
        <span className="cta-tyre__streak cta-tyre__streak--1" />
        <span className="cta-tyre__streak cta-tyre__streak--2" />
        <span className="cta-tyre__streak cta-tyre__streak--3" />
        <div className="cta-tyre__wheel">
          <svg viewBox="0 0 200 200" className="cta-tyre__svg" focusable="false">
            <defs>
              <radialGradient id="ctaTyreRubber" cx="50%" cy="40%" r="64%">
                <stop offset="0%" stopColor="#2b3445" />
                <stop offset="68%" stopColor="#111827" />
                <stop offset="100%" stopColor="#060a12" />
              </radialGradient>
              <linearGradient id="ctaTyreAlloy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f4f7fc" />
                <stop offset="52%" stopColor="#c7d0de" />
                <stop offset="100%" stopColor="#8b97ab" />
              </linearGradient>
              <linearGradient id="ctaTyreCaliper" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffc247" />
                <stop offset="100%" stopColor="#e08e00" />
              </linearGradient>
            </defs>

            <circle cx="100" cy="100" r="96" fill="url(#ctaTyreRubber)" />
            <circle
              cx="100"
              cy="100"
              r="89"
              fill="none"
              stroke="#3a4559"
              strokeWidth="5"
              strokeDasharray="7 9"
              strokeLinecap="round"
            />
            <circle cx="100" cy="100" r="73" fill="none" stroke="#1b2434" strokeWidth="7" />
            <circle cx="100" cy="100" r="67" fill="none" stroke="#2e3a4f" strokeWidth="1.5" />

            <circle cx="100" cy="100" r="59" fill="#0d1526" />
            <rect x="134" y="77" width="24" height="46" rx="9" fill="url(#ctaTyreCaliper)" />
            <circle cx="146" cy="86" r="2.4" fill="#7a4c00" />
            <circle cx="146" cy="114" r="2.4" fill="#7a4c00" />

            <g className="cta-tyre__spin">
              <circle cx="100" cy="100" r="55" fill="none" stroke="url(#ctaTyreAlloy)" strokeWidth="6" />
              {SPOKES.map((angle) => (
                <g key={angle} transform={`rotate(${angle} 100 100)`}>
                  <rect x="93.5" y="43" width="5" height="44" rx="2.5" fill="url(#ctaTyreAlloy)" />
                  <rect x="101.5" y="43" width="5" height="44" rx="2.5" fill="url(#ctaTyreAlloy)" />
                </g>
              ))}
              <circle cx="100" cy="100" r="16" fill="url(#ctaTyreAlloy)" />
              <circle cx="100" cy="100" r="9" fill="#1e3a8a" />
              <circle cx="100" cy="100" r="3.2" fill="#e8edf7" />
            </g>
          </svg>
        </div>
      </div>
      <div className="cta-tyre__road">
        <span className="cta-tyre__lane" />
      </div>
    </div>
  )
}

export function CtaBand({ settings, lang = 'en' }: { settings: SiteSettings; lang?: LangCode }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="shell cta-band__inner">
        <Reveal className="cta-band__copy">
          <p className="eyebrow">Next step</p>
          <h2 className="display cta-band__title" id="cta-title">
            {t(lang, settings.cta.title)}
          </h2>
          <p className="cta-band__body">{t(lang, settings.cta.body)}</p>
        </Reveal>

        <RollingWheel />

        <Reveal className="cta-band__actions" delay={120}>
          <div className="cta-band__buttons">
            <Link className="btn btn-accent btn-lg" href="/book">
              {t(lang, 'Book a service')}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn-ghost btn-lg" href="/quote">
              {t(lang, 'Request a quote')}
            </Link>
          </div>
          <div className="cta-band__contacts">
            <a className="cta-band__contact" href={telLink(settings.phone)}>
              <PhoneCall size={15} aria-hidden="true" />
              {settings.phone}
            </a>
            <WhatsAppCTA
              number={settings.whatsapp}
              message={settings.whatsappMessage}
              className="cta-band__contact cta-band__contact--wa"
              label={t(lang, 'WhatsApp us')}
            >
              {t(lang, 'WhatsApp us')}
            </WhatsAppCTA>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
