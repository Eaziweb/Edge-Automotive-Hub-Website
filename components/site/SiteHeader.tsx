'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from '@/lib/auth-client'
import { ArrowUpRight, Phone, PhoneCall, TriangleAlert, X } from 'lucide-react'
import { socialLinks } from '@/lib/socials'
import { telLink, whatsappLink } from '@/lib/format'
import type { SiteSettings } from '@/lib/types'
import { EdgeGlyph } from './EdgeGlyph'
import { SocialIcon, WhatsAppGlyph } from './SocialIcon'
import { LanguageSwitcher } from './Language'
import { t, type LangCode } from '@/lib/i18n'

const PRIMARY_NAV = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/vehicles', label: 'Vehicles' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

const DRAWER_NAV = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/vehicles', label: 'Vehicles' },
  { href: '/book', label: 'Book a service' },
  { href: '/quote', label: 'Request a quote' },
  { href: '/emergency', label: 'Roadside help' },
  { href: '/about', label: 'About the workshop' },
  { href: '/contact', label: 'Contact' },
]

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader({ settings, lang = 'en' }: { settings: SiteSettings; lang?: LangCode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const { data: session } = useSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 120)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(focusTimer)
    }
  }, [open, close])

  const socials = socialLinks(settings.socials)
  const role = (session?.user as { role?: string } | undefined)?.role
  const isStaff = role === 'admin' || role === 'superadmin'
  const account = session?.user
    ? { href: isStaff ? '/admin' : '/account', label: t(lang, isStaff ? 'Admin' : 'My garage') }
    : { href: '/account/login', label: t(lang, 'Sign in') }

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="utility-bar">
          <div className="shell utility-bar__inner">
            <p className="utility-bar__announce">{settings.announcement}</p>
            <div className="utility-bar__group">
              <span className="utility-bar__item utility-bar__group--hours">
                <Phone aria-hidden="true" size={13} />
                {settings.hoursShort}
              </span>
              <Link className="utility-bar__item" href="/emergency">
                <TriangleAlert aria-hidden="true" size={13} />
                <span>{t(lang, '24/7 roadside')}</span>
              </Link>
              <a className="utility-bar__item" href={telLink(settings.phone)}>
                <PhoneCall aria-hidden="true" size={13} />
                <span>{settings.phone}</span>
              </a>
              <LanguageSwitcher lang={lang} compact />
            </div>
          </div>
        </div>

        <div className="shell header-main">
          <Link className="brand" href="/" aria-label={`${settings.brandName} — home`}>
            <Image
              src={settings.logo || '/images/logo.svg'}
              alt=""
              width={46}
              height={46}
              className="brand__logo"
              priority
              unoptimized={(settings.logo || '').endsWith('.svg')}
            />
            <span className="brand__text">
              <span className="brand__name">{settings.brandName}</span>
              <span className="brand__sub">{settings.brandSub}</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              >
                {t(lang, item.label)}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link className="header-account" href={account.href}>
              {account.label}
            </Link>
            <Link className="btn btn-accent btn-sm header-book" href="/book">
              {t(lang, 'Book a service')}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`drawer-overlay ${open ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={close}
      />

      <aside
        id="site-menu"
        className={`drawer ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
      >
        <div className="drawer__top">
          <Link className="brand" href="/" onClick={close}>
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
          <button ref={closeRef} type="button" className="drawer__close" onClick={close} aria-label="Close menu">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer__meta">
          <p className="drawer__eyebrow">Menu</p>
          <LanguageSwitcher lang={lang} />
        </div>

        <nav className="drawer__nav" aria-label="Site menu">
          {DRAWER_NAV.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="drawer__link"
              style={{ '--i': index } as React.CSSProperties}
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              onClick={close}
              tabIndex={open ? 0 : -1}
            >
              <EdgeGlyph className="drawer__link-mark" />
              {t(lang, item.label)}
            </Link>
          ))}
        </nav>

        <div className="drawer__foot">
          <div className="drawer__actions">
            <Link className="btn btn-accent btn-sm" href="/book" tabIndex={open ? 0 : -1} onClick={close}>
              {t(lang, 'Book a service')}
            </Link>
            <a
              className="btn btn-wa btn-sm"
              href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
            >
              <WhatsAppGlyph size={15} />
              {t(lang, 'WhatsApp us')}
            </a>
          </div>

          <div className="drawer__contact">
            <a href={telLink(settings.phone)}>{settings.phone}</a>
            <a href={telLink(settings.emergencyPhone)}>24/7 roadside · {settings.emergencyPhone}</a>
            <span>{settings.address}</span>
            <span>{settings.hoursShort}</span>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </div>

          <div className="drawer__socials">
            {socials.map((social) => (
              <a
                key={social.label}
                className="social-chip"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={open ? 0 : -1}
                aria-label={`${settings.brandName} on ${social.label}`}
              >
                <SocialIcon label={social.label} />
                <span>{social.label}</span>
              </a>
            ))}
          </div>

          <div className="drawer__links">
            <Link href={account.href} tabIndex={open ? 0 : -1} onClick={close}>
              {account.label}
            </Link>
            <Link href={isStaff ? '/admin' : '/admin/login'} tabIndex={open ? 0 : -1} onClick={close}>
              {t(lang, 'Staff login')}
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}
