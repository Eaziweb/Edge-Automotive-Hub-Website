import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Stars } from './Stars'
import type { SiteSettings } from '@/lib/types'

export function HomeHero({ settings }: { settings: SiteSettings }) {
  const { hero } = settings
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
            <Link className="btn btn-light btn-lg" href="/book">
              Book a service
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn-on-ink btn-lg" href="/quote">
              Request a quote
            </Link>
          </div>
          <div className="hero__rating">
            <Stars rating={rating} />
            <strong>{hero.ratingValue}</strong>
            <span>{hero.ratingNote}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
