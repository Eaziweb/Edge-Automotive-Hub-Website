'use client'

import Link from 'next/link'
import { useEffect, useRef, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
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
  const listRef = useRef<HTMLOListElement | null>(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'))
    if (!cards.length) return

    const mobile = window.matchMedia('(max-width: 820px)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    const measure = () => {
      frame = 0
      const stacked = mobile.matches && !reduced.matches
      cards.forEach((card, index) => {
        const next = cards[index + 1]
        if (!stacked || !next) {
          card.style.removeProperty('--stack')
          return
        }
        const top = card.getBoundingClientRect().top
        const nextTop = next.getBoundingClientRect().top
        const travel = Math.max(card.offsetHeight, 1)
        const progress = Math.min(1, Math.max(0, 1 - (nextTop - top) / travel))
        card.style.setProperty('--stack', progress.toFixed(3))
      })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    mobile.addEventListener('change', schedule)
    reduced.addEventListener('change', schedule)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      mobile.removeEventListener('change', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [steps])

  if (!steps.length) return null

  return (
    <section className="steps-road" aria-labelledby="steps-title">
      <div className="shell">
        <Reveal className="section-head section-head--road">
          <div>
            <p className="eyebrow">{t(lang, 'How it works')}</p>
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
            <Link className="link-arrow" href="/book">
              {t(lang, 'Book a service')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <ol className="road__steps" ref={listRef}>
          {steps.map((step, index) => (
            <li
              key={`${step.title}-${index}`}
              className="road-step"
              data-step
              style={{ '--i': index } as CSSProperties}
            >
              <div className="road-step__card">
                <span className="road-step__stop" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="road-step__title">{t(lang, step.title)}</h3>
                <p className="road-step__body">{t(lang, step.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
