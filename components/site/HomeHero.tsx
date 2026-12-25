import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Stars } from './Stars'
import type { SiteSettings } from '@/lib/types'

export function HomeHero({ settings }: { settings: SiteSettings }) {
  const { hero, brandName } = settings
  const rating = Number.parseFloat(hero.ratingValue) || 5

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero__grid">
        <div className="hero__copy">
          <p className="hero__eyebrow">{hero.eyebrow}</p>
          <h1 className="hero__title" id="hero-title">
            <span className="hero__thin">{hero.thinLine}</span>
            <span className="hero__thick">{hero.thickLine}</span>
          </h1>
          <p className="hero__lead">{hero.lead}</p>
          <div className="hero__actions">
            <Link className="btn btn-accent btn-lg" href="/book">
              Book a service
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn-ghost btn-lg" href="/quote">
              Request a quote
            </Link>
          </div>
          <div className="hero__rating">
            <Stars rating={rating} />
            <strong>{hero.ratingValue}</strong>
            <span>{hero.ratingNote}</span>
          </div>
        </div>

        <div className="hero__visual">
          <Image
            src={hero.image}
            alt={`Technician working on a car inside the ${brandName} workshop`}
            fill
            priority
            sizes="(max-width: 899px) 100vw, 52vw"
            className="hero__img"
          />
          <span className="hero__plate">Independent workshop</span>
          <div className="hero__badge">
            <p className="hero__badge-title">{hero.badgeTitle}</p>
            <p className="hero__badge-text">{hero.badgeText}</p>
          </div>
          {hero.detailImage ? (
            <div className="hero__detail" aria-hidden="true">
              <Image src={hero.detailImage} alt="" fill sizes="150px" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
