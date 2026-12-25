import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, PhoneCall, Timer } from 'lucide-react'
import { Stars } from './Stars'
import { WhatsAppGlyph } from './SocialIcon'
import { telLink, whatsappLink } from '@/lib/format'
import { t, type LangCode } from '@/lib/i18n'
import type { SiteSettings } from '@/lib/types'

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
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            {t(lang, hero.eyebrow)}
          </p>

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

        <aside className="hero__side" aria-label="Why owners choose Edge">
          <div className="hero__plaque">
            <p className="hero__plaque-kicker">{hero.badgeTitle}</p>
            <p className="hero__plaque-title">{hero.badgeText}</p>
            <ul className="hero__proof">
              <li>
                <BadgeCheck size={17} aria-hidden="true" />
                <span>Fixed quote before we touch a bolt</span>
              </li>
              <li>
                <Timer size={17} aria-hidden="true" />
                <span>Most jobs finished the same day</span>
              </li>
              <li>
                <PhoneCall size={17} aria-hidden="true" />
                <span>24/7 roadside line · real person</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}
