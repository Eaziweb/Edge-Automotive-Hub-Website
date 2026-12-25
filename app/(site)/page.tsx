import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getFaqs, getReviews, getServices, getSettings, getVehicles } from '@/lib/data'
import { HomeHero } from '@/components/site/HomeHero'
import { Ticker } from '@/components/site/Ticker'
import { ServiceIndex } from '@/components/site/ServiceIndex'
import { Reveal } from '@/components/site/Reveal'
import { VehiclesRail } from '@/components/site/VehiclesRail'
import { EmergencyBand } from '@/components/site/EmergencyBand'
import { ReviewsRail } from '@/components/site/ReviewsRail'
import { Stars } from '@/components/site/Stars'
import { FaqAccordion } from '@/components/site/FaqAccordion'
import { CtaBand } from '@/components/site/CtaBand'

export default async function HomePage() {
  const [settings, services, vehicles, reviews, faqs] = await Promise.all([
    getSettings(),
    getServices(),
    getVehicles(),
    getReviews(),
    getFaqs(),
  ])

  const rating = Number.parseFloat(settings.hero.ratingValue) || 5

  return (
    <>
      <HomeHero settings={settings} />
      <Ticker items={settings.marquee} />

      <section className="section" aria-labelledby="services-title">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="kicker">01 — The catalogue</p>
              <h2 id="services-title" className="display display-md section-head__title">
                What we put right.
              </h2>
            </div>
            <div className="section-head__aside">
              <p className="lead">
                Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote —
                point at the index to preview the work.
              </p>
              <Link className="link-arrow" href="/services">
                Open the full index
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal>
            <ServiceIndex services={services} />
          </Reveal>
        </div>
      </section>

      <section className="stats-band" aria-label="The workshop in numbers">
        <div className="shell">
          <div className="stats-grid">
            {settings.stats.map((stat, index) => (
              <Reveal key={`${stat.label}-${index}`} className="stat" delay={index * 70}>
                <p className="stat__value">{stat.value}</p>
                <p className="stat__label">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="shell why-grid">
          <Reveal className="why-intro">
            <p className="kicker">02 — Why Edge</p>
            <h2 id="why-title" className="display display-md">
              The standard we hold.
            </h2>
            <p className="lead">
              {settings.tagline} Every promise below is printed on your invoice, not just this page.
            </p>
            <Link className="link-arrow" href="/about">
              How the workshop runs
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="why-list">
            {settings.why.map((item, index) => (
              <Reveal key={`${item.title}-${index}`} className="why-item" delay={index * 80}>
                <span className="why-item__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="why-item__title">{item.title}</h3>
                  <p className="why-item__body">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--flush-top" aria-labelledby="steps-title">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="kicker">03 — How it works</p>
              <h2 id="steps-title" className="display display-md section-head__title">
                Three steps, no runaround.
              </h2>
            </div>
            <div className="section-head__aside">
              <p className="lead">
                From the first click to the handover, you always know what is happening and what
                it costs.
              </p>
            </div>
          </Reveal>

          <div className="steps">
            {settings.steps.map((step, index) => (
              <Reveal key={`${step.title}-${index}`} className="step" delay={index * 90}>
                <span className="step__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="step__title">{step.title}</h3>
                <p className="step__body">{step.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <VehiclesRail vehicles={vehicles} />

      <EmergencyBand settings={settings} />

      <section className="section" aria-labelledby="reviews-title">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="kicker">04 — Word of mouth</p>
              <h2 id="reviews-title" className="display display-md section-head__title">
                Owners talk. We listen.
              </h2>
            </div>
            <div className="section-head__aside">
              <div className="hero__rating" style={{ marginTop: 0 }}>
                <Stars rating={rating} />
                <strong>{settings.hero.ratingValue}</strong>
                <span>{settings.hero.ratingNote}</span>
              </div>
              <p className="lead">
                Unedited reviews from owners who trust us with their cars — hover the rail to pause
                and read.
              </p>
            </div>
          </Reveal>
        </div>
        <ReviewsRail reviews={reviews} />
      </section>

      <section className="section section--flush-top" aria-labelledby="faq-title">
        <div className="shell faq-grid">
          <Reveal className="faq-intro">
            <p className="kicker">05 — Questions</p>
            <h2 id="faq-title" className="display display-md">
              Straight answers.
            </h2>
            <p className="lead">
              The things owners ask us most. Anything else — call, message or drop by the workshop.
            </p>
            <div className="faq-intro__cta">
              <Link className="btn btn-ink" href="/contact">
                Ask a question
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqAccordion faqs={faqs} />
          </Reveal>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
