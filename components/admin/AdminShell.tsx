'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  CalendarDays, Car, ExternalLink, FileText, HelpCircle, LayoutDashboard, LogOut, Mail, Menu,
  MessageSquare, Settings, ShieldCheck, Star, Truck, Wrench, type LucideIcon,
} from 'lucide-react'
import { ProfilePhoto } from '@/components/admin/ProfilePhoto'
import { signOut } from '@/lib/auth-client'
import { moduleInfo, type AdminModule } from '@/lib/admin-modules'
import { initials } from '@/lib/format'
import type { SessionUser } from '@/lib/session'

export interface AdminCounts {
  appointments?: number
  quotes?: number
  emergency?: number
  messages?: number
}

const MODULE_ICONS: Record<AdminModule, LucideIcon> = {
  appointments: CalendarDays,
  services: Wrench,
  vehicles: Car,
  quotes: FileText,
  emergency: Truck,
  reviews: Star,
  faqs: HelpCircle,
  messages: MessageSquare,
  subscribers: Mail,
  content: Settings,
}

const GROUP_ORDER: { label: string; keys: (AdminModule | 'team')[] }[] = [
  { label: 'Workshop floor', keys: ['appointments', 'quotes', 'emergency', 'messages', 'subscribers'] },
  { label: 'Content', keys: ['services', 'vehicles', 'reviews', 'faqs', 'content'] },
  { label: 'Access', keys: ['team'] },
]

function isActivePath(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin'
  return pathname === href || pathname.startsWith(`${href}/`)
}

const pathFor = (key: AdminModule | 'team') => (key === 'team' ? '/admin/superadmin' : moduleInfo(key).path)
const labelFor = (key: AdminModule | 'team') => (key === 'team' ? 'Team & access' : moduleInfo(key).label)

export function AdminShell({
  user,
  counts,
  children,
}: {
  user: SessionUser
  counts: AdminCounts
  children: ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const groups = GROUP_ORDER.map((group) => ({
    ...group,
    keys: group.keys.filter((key) =>
      user.role === 'superadmin' ? true : key !== 'team' && user.permissions.includes(key),
    ),
  })).filter((group) => group.keys.length > 0)

  const activeItem = groups.flatMap((g) => g.keys).find((key) => isActivePath(pathname, pathFor(key)))
  const title = activeItem ? labelFor(activeItem) : 'Overview'

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
    } catch {
      // Even if the request fails, send the user back to the sign-in page.
    }
    window.location.replace('/admin/login')
  }

  const navLink = (key: string, label: string, href: string, Icon: LucideIcon, badge?: number) => (
    <Link key={key} href={href} onClick={close}
      className={`adm-nav__link ${isActivePath(pathname, href) ? 'is-active' : ''}`}
      aria-current={isActivePath(pathname, href) ? 'page' : undefined}>
      <Icon aria-hidden="true" />
      <span>{label}</span>
      {badge ? (
        <span className="adm-nav__badge" aria-label={`${badge} waiting`}>{badge > 99 ? '99+' : badge}</span>
      ) : null}
    </Link>
  )

  return (
    <div className="adm">
      <div className={`adm-overlay ${open ? 'is-open' : ''}`} aria-hidden="true" onClick={close} />

      <aside className={`adm-sidebar on-ink ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
        <Link className="adm-brand" href="/admin" onClick={close}>
          <Image src="/images/logo.svg" alt="" width={38} height={38} unoptimized />
          <span>
            <span className="adm-brand__name">Edge Auto Hub</span>
            <span className="adm-brand__sub">Admin workspace</span>
          </span>
        </Link>

        <nav className="adm-nav" aria-label="Admin pages">
          <div>
            <p className="adm-nav__label">Overview</p>
            <div className="adm-nav__list">{navLink('overview', 'Dashboard', '/admin', LayoutDashboard)}</div>
          </div>
          {groups.map((group) => (
            <div key={group.label}>
              <p className="adm-nav__label">{group.label}</p>
              <div className="adm-nav__list">
                {group.keys.map((key) =>
                  navLink(
                    key,
                    labelFor(key),
                    pathFor(key),
                    key === 'team' ? ShieldCheck : MODULE_ICONS[key],
                    counts[key as keyof AdminCounts],
                  ),
                )}
              </div>
            </div>
          ))}
        </nav>

        <div className="adm-sidebar__foot">
          <div className="adm-sidebar__user">
            <ProfilePhoto fallback={initials(user.name)} />
            <span>
              <strong>{user.name}</strong>
              <span>{user.email} · {user.role === 'superadmin' ? 'Superadmin' : 'Admin'}</span>
            </span>
          </div>
          <Link className="adm-nav__link" href="/" target="_blank" rel="noopener">
            <ExternalLink aria-hidden="true" />
            <span>View website</span>
          </Link>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <button type="button" className="adm-topbar__toggle" aria-expanded={open}
            aria-label={open ? 'Close admin menu' : 'Open admin menu'}
            onClick={() => setOpen((value) => !value)}>
            <Menu size={19} aria-hidden="true" />
          </button>
          <p className="adm-topbar__title">{title}</p>
          <span className="adm-topbar__spacer" />
          <Link className="adm-topbar__site" href="/" target="_blank" rel="noopener">
            View site
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}
            aria-busy={signingOut} disabled={signingOut}>
            <LogOut size={15} aria-hidden="true" />
            <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </div>
  )
}
