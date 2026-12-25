import Link from 'next/link'
import { ArrowUpRight, Car } from 'lucide-react'
import { Reveal } from './Reveal'
import { SplitHeading } from './SplitHeading'
import { t, type LangCode } from '@/lib/i18n'

export function StepsRoad({
  steps,
  lang = 'en',
}: {
  steps: { title: string; body: string }[]
  lang?: LangCode
}) {
  if (!steps.length) return null

  return (
    <section className="steps-road" aria-labelledby="steps-title">
      <div className="shell">
        <Reveal className="section-head section-head--road">
          <div>
            <p className="eyebrow eyebrow--light">How it works</p>
            <SplitHeading
              id="steps-title"
              className="display display-md section-head__title"
              text={t(lang, 'Three steps, no runaround.')}
            />
          </div>
          <div className="section-head__aside">
            <p className="lead">
              {t(
                lang,
                'From the first click to the handover, you always know what is happening and what it costs.',
              )}
            </p>
            <Link className="link-arrow link-arrow--light" href="/book">
              {t(lang, 'Book a service')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="road">
          <div className="road__lane" aria-hidden="true">
            <span className="road__car">
              <Car size={22} />
            </span>
          </div>
          <ol className="road__steps">
            {steps.map((step, index) => (
              <Reveal as="li" key={`${step.title}-${index}`} className="road-step" delay={index * 90}>
                <span className="road-step__stop" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </span>
                <h3 className="road-step__title">{t(lang, step.title)}</h3>
                <p className="road-step__body">{t(lang, step.body)}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
