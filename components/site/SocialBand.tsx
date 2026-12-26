import { ArrowUpRight } from 'lucide-react'
import { socialLinks } from '@/lib/socials'
import { t, type LangCode } from '@/lib/i18n'
import type { SiteSettings } from '@/lib/types'
import { Reveal } from './Reveal'
import { SplitHeading } from './SplitHeading'
import { SocialIcon } from './SocialIcon'

function handleFor(href: string) {
  try {
    const path = new URL(href).pathname.replace(/^\/+|\/+$/g, '')
    return path ? `@${path.replace(/^@/, '')}` : ''
  } catch {
    return ''
  }
}

export function SocialBand({ settings, lang = 'en' }: { settings: SiteSettings; lang?: LangCode }) {
  const socials = socialLinks(settings.socials)
  if (!socials.length) return null

  return (
    <section className="social-band" aria-labelledby="social-title">
      <div className="shell social-band__grid">
        <Reveal className="social-band__intro">
          <p className="eyebrow">{t(lang, 'On social')}</p>
          <SplitHeading
            id="social-title"
            className="display display-md"
            text={t(lang, 'Follow the work.')}
          />
          <p className="lead">
            {t(
              lang,
              'Job walkthroughs, before-and-after repairs and the occasional workshop dog. Follow along on the platform you already use.',
            )}
          </p>
        </Reveal>

        <Reveal className="social-band__list" delay={100}>
          {socials.map((social) => {
            const handle = handleFor(social.href)
            return (
              <a
                key={social.label}
                className="social-row"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${settings.brandName} on ${social.label}`}
              >
                <span className="social-row__mark" aria-hidden="true">
                  <SocialIcon label={social.label} />
                </span>
                <span className="social-row__text">
                  <span className="social-row__name">{social.label}</span>
                  {handle ? <span className="social-row__handle">{handle}</span> : null}
                </span>
                <ArrowUpRight className="social-row__arrow" size={20} aria-hidden="true" />
              </a>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
