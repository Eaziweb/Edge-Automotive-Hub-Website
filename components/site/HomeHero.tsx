import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, PhoneCall } from 'lucide-react'
import { Stars } from './Stars'
import { EdgeGlyph } from './EdgeGlyph'
import { WhatsAppGlyph } from './SocialIcon'
import { telLink, whatsappLink } from '@/lib/format'
import { t, type LangCode } from '@/lib/i18n'
import type { SiteSettings } from '@/lib/types'

const JOB_CARD_STEPS = [
  {
    label: 'Intake',
    body: 'Keys logged, symptoms heard, road test if it can be driven.',
  },
  {
    label: 'Diagnosis',
    body: 'Fault traced and photographed before any parts are ordered.',
  },
  {
    label: 'Quote',
    body: 'A fixed price sent for your approval. No work starts without it.',
  },
  {
    label: 'Sign-off',
    body: 'Repaired, road tested and itemised line by line on collection.',
  },
]

export function HomeHero({ settings, lang = 'en' }: { settings: SiteSettings; lang?: LangCode }) {
  const { hero } = settings
  const rating = Number.parseFloat(hero.ratingValue) || 5

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        {hero.image ? (
          <Image
            src={hero.image}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero__bg-img"
          />
        ) : null}
        <span className="hero__wash" />
        <span className="hero__gridlines" />
      </div>

      <div className="shell hero__grid">
        <div className="hero__copy">
          <h1 className="hero__title" id="hero-title">
            <span className="hero__thin">{t(lang, hero.thinLine)}</span>
            <span className="hero__thick">{t(lang, hero.thickLine)}</span>
          </h1>

          <p className="hero__lead">{t(lang, hero.lead)}</p>

          <div className="hero__actions">
            <Link className="btn btn-light btn-lg" href="/book">
              {t(lang, 'Book a service')}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn-on-ink btn-lg" href="/quote">
              {t(lang, 'Request a quote')}
            </Link>
          </div>

          <div className="hero__contact">
            <a className="hero__contact-link" href={telLink(settings.phone)}>
              <PhoneCall size={15} aria-hidden="true" />
              {settings.phone}
            </a>
            <a
              className="hero__contact-link"
              href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppGlyph size={16} />
              {t(lang, 'WhatsApp the workshop')}
            </a>
          </div>

          <div className="hero__rating">
            <Stars rating={rating} />
            <strong>{hero.ratingValue}/5</strong>
            <span>{hero.ratingNote}</span>
          </div>
        </div>

        <aside className="hero__side" aria-label={t(lang, 'How a repair runs')}>
          <div className="hero__docket">
            <div className="hero__docket-head">
              <span className="hero__docket-label">{t(lang, hero.badgeTitle || 'Job card')}</span>
              <EdgeGlyph className="hero__docket-mark" />
            </div>
            {hero.badgeText ? (
              <p className="hero__docket-title">{t(lang, hero.badgeText)}</p>
            ) : null}
            <ol className="hero__docket-steps">
              {JOB_CARD_STEPS.map((step, index) => (
                <li key={step.label}>
                  <span className="hero__docket-num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="hero__docket-step">
                    <strong>{t(lang, step.label)}</strong>
                    <span>{t(lang, step.body)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <span className="hero__docket-stamp" aria-hidden="true">
              {t(lang, 'Road tested')}
            </span>
          </div>
        </aside>
      </div>
    </section>
  )
}
