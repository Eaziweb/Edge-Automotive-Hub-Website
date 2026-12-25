import Link from 'next/link'
import { ArrowUpRight, PhoneCall } from 'lucide-react'
import { Reveal } from './Reveal'
import { WhatsAppCTA } from './WhatsAppCTA'
import { telLink } from '@/lib/format'
import { t, type LangCode } from '@/lib/i18n'
import type { SiteSettings } from '@/lib/types'

export function CtaBand({ settings, lang = 'en' }: { settings: SiteSettings; lang?: LangCode }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="shell cta-band__inner">
        <Reveal>
          <p className="eyebrow">Next step</p>
          <h2 className="display cta-band__title" id="cta-title">
            {t(lang, settings.cta.title)}
          </h2>
          <p className="cta-band__body">{t(lang, settings.cta.body)}</p>
        </Reveal>
        <Reveal className="cta-band__actions" delay={120}>
          <Link className="btn btn-accent btn-lg" href="/book">
            {t(lang, 'Book a service')}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost btn-lg" href="/quote">
            {t(lang, 'Request a quote')}
          </Link>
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
        </Reveal>
      </div>
    </section>
  )
}
