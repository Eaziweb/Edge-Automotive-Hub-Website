import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'
import type { SiteSettings } from '@/lib/types'

export function CtaBand({ settings }: { settings: SiteSettings }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="shell cta-band__inner">
        <Reveal>
          <p className="eyebrow">Next step</p>
          <h2 className="display cta-band__title" id="cta-title">
            {settings.cta.title}
          </h2>
          <p className="cta-band__body">{settings.cta.body}</p>
        </Reveal>
        <Reveal className="cta-band__actions" delay={120}>
          <Link className="btn btn-ink btn-lg" href="/book">
            Book a service
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost btn-lg" href="/quote">
            Request a quote
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
