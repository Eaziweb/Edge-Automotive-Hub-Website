import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Check } from 'lucide-react'
import { getFaqs, getReviews, getServices, getSettings, getVehicles } from '@/lib/data'
import { HomeHero } from '@/components/site/HomeHero'
import { Ticker } from '@/components/site/Ticker'
import { ServiceIndex } from '@/components/site/ServiceIndex'
import { StatsBand } from '@/components/site/StatsBand'
import { SplitHeading } from '@/components/site/SplitHeading'
import { StepsRoad } from '@/components/site/StepsRoad'
import { Reveal } from '@/components/site/Reveal'
import { VehiclesRail } from '@/components/site/VehiclesRail'
import { EmergencyBand } from '@/components/site/EmergencyBand'
import { ReviewsRail } from '@/components/site/ReviewsRail'
import { Newsletter } from '@/components/site/Newsletter'
import { Stars } from '@/components/site/Stars'
import { FaqAccordion } from '@/components/site/FaqAccordion'
import { CtaBand } from '@/components/site/CtaBand'
import { t } from '@/lib/i18n'
import { getLang } from '@/lib/i18n-server'

export default async function HomePage() {
  const [settings, services, vehicles, reviews, faqs, lang] = await Promise.all([
    getSettings(),
    getServices(),
    getVehicles(),
    getReviews(),
    getFaqs(),
    getLang(),
  ])

  const rating = Number.parseFloat(settings.hero.ratingValue) || 5
  const standardImage = settings.hero.detailImage || '/images/engine-bay.webp'

  return (
    <>
      <HomeHero settings={settings} lang={lang} />
      <Ticker items={settings.marquee} />

      <section className="section" aria-labelledby="services-title">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">What we do</p>
              <SplitHeading
                id="services-title"
                className="display display-md section-head__title"
                text={t(lang, 'What we put right.')}
              />
            </div>
            <div className="section-head__aside">
              <p className="lead">
                {t(
                  lang,
                  'Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote before we touch a bolt.',
                )}
              </p>
              <Link className="link-arrow" href="/services">
                {t(lang, 'See the full service index')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal>
            <ServiceIndex services={services} />
          </Reveal>
        </div>
      </section>

      <StatsBand stats={settings.stats} />

      <section className="standard" aria-labelledby="why-title">
        <div className="standard__art" aria-hidden="true">
          <Image
            src="/images/wireframe-car.webp"
            alt=""
            fill
            sizes="(max-width: 900px) 80vw, 560px"
          />
        </div>
        <div className="shell standard__grid">
          <Reveal className="standard__intro">
            <p className="eyebrow eyebrow--light">The promises</p>
            <SplitHeading
              id="why-title"
              className="display display-md"
              text={t(lang, 'The standard we hold.')}
            />
            <p className="lead lead--light">
              {t(lang, settings.tagline)}{' '}
              {t(lang, 'Every promise below is printed on your invoice, not just this page.')}
            </p>
            <Link className="link-arrow link-arrow--light" href="/about">
              {t(lang, 'How the workshop runs')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <div className="standard__media">
              <Image
                src={standardImage}
                alt={`Engine bay mid-diagnosis inside the ${settings.brandName} workshop`}
                fill
                sizes="(max-width: 900px) 100vw, 42vw"
              />
              <span className="standard__media-tag">Diagnosis first. Every time.</span>
            </div>
          </Reveal>

          <div className="standard__list">
            {settings.why.map((item, index) => (
              <Reveal
                key={`${item.title}-${index}`}
                className="standard-item"
                delay={index * 80}
              >
                <span className="standard-item__node" aria-hidden="true">
                  <Check size={15} />
                </span>
                <div>
                  <h3 className="standard-item__title">{item.title}</h3>
                  <p className="standard-item__body">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <StepsRoad steps={settings.steps} lang={lang} />

      <VehiclesRail vehicles={vehicles} lang={lang} />

      <EmergencyBand settings={settings} />

      <section className="section reviews" aria-labelledby="reviews-title">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Reviews</p>
              <SplitHeading
                id="reviews-title"
                className="display display-md section-head__title"
                text={t(lang, 'Owners talk. We listen.')}
              />
            </div>
            <div className="section-head__aside">
              <p className="rating-line">
                <Stars rating={rating} />
                <strong>{settings.hero.ratingValue}/5</strong>
                <span>{settings.hero.ratingNote}</span>
              </p>
              <p className="lead">
                Reviews are managed from the workshop dashboard — real owners, in their own words.
              </p>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <ReviewsRail reviews={reviews} />
        </Reveal>
      </section>

      <Newsletter lang={lang} />

      <section className="section" aria-labelledby="faq-title">
        <div className="shell faq-grid">
          <Reveal className="faq-intro">
            <p className="eyebrow">FAQs</p>
            <SplitHeading
              id="faq-title"
              className="display display-md"
              text={t(lang, 'Straight answers.')}
            />
            <p className="lead">
              The things owners ask us most. Anything else — call, message or drop by the workshop.
            </p>
            <div className="faq-intro__cta">
              <Link className="btn btn-accent" href="/contact">
                {t(lang, 'Ask a question')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqAccordion faqs={faqs} />
          </Reveal>
        </div>
      </section>

      <CtaBand settings={settings} lang={lang} />
    </>
  )
}
