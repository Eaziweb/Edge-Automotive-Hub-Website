import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MapPin, PhoneCall } from 'lucide-react'
import { socialLinks } from '@/lib/socials'
import { telLink, whatsappLink } from '@/lib/format'
import type { Service, SiteSettings } from '@/lib/types'
import { t, type LangCode } from '@/lib/i18n'
import { SocialIcon, WhatsAppGlyph } from './SocialIcon'

const EXPLORE = [
  { href: '/services', label: 'Service catalogue' },
  { href: '/vehicles', label: 'Vehicles we service' },
  { href: '/book', label: 'Book a service' },
  { href: '/quote', label: 'Request a quote' },
  { href: '/emergency', label: '24/7 roadside help' },
  { href: '/about', label: 'About the workshop' },
  { href: '/contact', label: 'Contact & directions' },
]

export function SiteFooter({
  settings,
  services,
  lang = 'en',
}: {
  settings: SiteSettings
  services: Service[]
  lang?: LangCode
}) {
  const socials = socialLinks(settings.socials)
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer__bg" aria-hidden="true">
        <Image
          src="/images/wireframe-car.webp"
          alt=""
          fill
          sizes="(max-width: 900px) 70vw, 460px"
          className="site-footer__car"
        />
      </div>

      <div className="shell site-footer__top">
        <div className="footer-brand">
          <Link className="brand brand--footer" href="/" aria-label={`${settings.brandName} — home`}>
            <Image
              src={settings.logo || '/images/logo.svg'}
              alt=""
              width={46}
              height={46}
              className="brand__logo"
              unoptimized={(settings.logo || '').endsWith('.svg')}
            />
            <span className="brand__text">
              <span className="brand__name">{settings.brandName}</span>
              <span className="brand__sub">{settings.brandSub}</span>
            </span>
          </Link>
          <p className="footer-blurb">{settings.tagline}</p>
          <div className="footer-actions">
            <a className="btn btn-light btn-sm" href={telLink(settings.phone)}>
              <PhoneCall size={15} aria-hidden="true" />
              {settings.phone}
            </a>
            <a
              className="btn btn-wa btn-sm"
              href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppGlyph size={16} />
              {t(lang, 'WhatsApp us')}
            </a>
          </div>
          <h2 className="footer-heading footer-heading--social">{t(lang, 'Follow the workshop')}</h2>
          <div className="footer-socials">
            {socials.map((social) => (
              <a
                key={social.label}
                className="social-chip"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${settings.brandName} on ${social.label}`}
              >
                <SocialIcon label={social.label} />
                <span>{social.label}</span>
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Explore">
          <h2 className="footer-heading">{t(lang, 'Explore')}</h2>
          <div className="footer-links">
            {EXPLORE.map((item) => (
              <Link key={item.href} href={item.href}>
                {t(lang, item.label)}
              </Link>
            ))}
          </div>
        </nav>

        <nav aria-label="Popular services">
          <h2 className="footer-heading">{t(lang, 'Services')}</h2>
          <div className="footer-links">
            {services.slice(0, 6).map((service) => (
              <Link key={service.id} href={`/services/${service.slug}`}>
                {service.title}
              </Link>
            ))}
            <Link href="/services" className="footer-links__more">
              {t(lang, 'All services')}
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </nav>

        <div className="footer-visit">
          <h2 className="footer-heading">{t(lang, 'Visit the workshop')}</h2>
          <div className="footer-contact">
            <p className="footer-contact__address">
              <MapPin size={15} aria-hidden="true" />
              {settings.address}
            </p>
            <a href={telLink(settings.phone)}>{settings.phone}</a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <p>{settings.hours}</p>
            <Link className="footer-contact__roadside" href="/emergency">
              Roadside line · {settings.emergencyPhone}
            </Link>
          </div>
        </div>
      </div>

      <div className="shell site-footer__bottom">
        <p>
          © {year} {settings.brandName}. Dealer-level equipment. Straight answers.
        </p>
        <div className="site-footer__legal">
          <Link href="/account">{t(lang, 'My garage')}</Link>
          <Link href="/book">{t(lang, 'Book a service')}</Link>
          <Link href="/quote">{t(lang, 'Request a quote')}</Link>
          <Link href="/admin/login">{t(lang, 'Staff login')}</Link>
        </div>
      </div>
    </footer>
  )
}
