import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { socialLinks } from '@/lib/socials'
import { telLink } from '@/lib/format'
import type { Service, SiteSettings } from '@/lib/types'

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
}: {
  settings: SiteSettings
  services: Service[]
}) {
  const socials = socialLinks(settings.socials)
  const year = new Date().getFullYear()
  const word = settings.brandName.split(' ')[0] || 'EDGE'

  return (
    <footer className="site-footer on-ink">
      <div className="shell site-footer__top">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label={`${settings.brandName} — home`}>
            <Image
              src={settings.logo || '/images/logo.svg'}
              alt=""
              width={42}
              height={42}
              className="brand__logo"
              unoptimized={(settings.logo || '').endsWith('.svg')}
            />
            <span className="brand__text">
              <span className="brand__name">{settings.brandName}</span>
              <span className="brand__sub">{settings.brandSub}</span>
            </span>
          </Link>
          <p className="footer-blurb">{settings.tagline}</p>
          <div className="footer-socials">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer">
                {social.label}
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Explore">
          <h2 className="footer-heading">Explore</h2>
          <div className="footer-links">
            {EXPLORE.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        <nav aria-label="Popular services">
          <h2 className="footer-heading">Services</h2>
          <div className="footer-links">
            {services.slice(0, 6).map((service) => (
              <Link key={service.id} href={`/services/${service.slug}`}>
                {service.title}
              </Link>
            ))}
          </div>
        </nav>

        <div>
          <h2 className="footer-heading">Visit the workshop</h2>
          <div className="footer-contact">
            <p>{settings.address}</p>
            <a href={telLink(settings.phone)}>{settings.phone}</a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <p>{settings.hours}</p>
            <Link href="/emergency">
              Roadside line · {settings.emergencyPhone}
            </Link>
          </div>
        </div>
      </div>

      <p className="footer-wordmark" aria-hidden="true">
        {word}
      </p>

      <div className="shell site-footer__bottom">
        <p>
          © {year} {settings.brandName}. Independent workshop, straight answers.
        </p>
        <div className="site-footer__legal">
          <Link href="/book">Book a service</Link>
          <Link href="/quote">Request a quote</Link>
          <Link href="/admin/login">Staff login</Link>
        </div>
      </div>
    </footer>
  )
}
