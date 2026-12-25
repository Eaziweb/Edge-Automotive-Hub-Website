import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { canAccess, requireUser } from '@/lib/session'
import {
  getAppointments,
  getDashboardStats,
  getEmergencyRequests,
  getQuotes,
} from '@/lib/data'
import { isAdminModule, moduleInfo, type AdminModule } from '@/lib/admin-modules'
import { formatBookingDate, formatDateTime, formatTimeLabel } from '@/lib/format'
import { todayStr } from '@/lib/slots'
import { StatusPill } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Dashboard' }

interface StatCard {
  label: string
  value: number
  note: string
  href: string
  tone?: 'accent' | 'danger'
  module?: AdminModule
  superadminOnly?: boolean
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>
}) {
  const user = await requireUser()
  const { denied } = await searchParams
  const [stats, appointments, quotes, emergencies] = await Promise.all([
    getDashboardStats(),
    getAppointments(),
    getQuotes(),
    getEmergencyRequests(),
  ])

  const today = todayStr()
  const upcoming = appointments
    .filter((item) => item.date >= today && item.status !== 'cancelled' && item.status !== 'completed')
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 6)
  const recentQuotes = quotes.slice(0, 5)
  const activeEmergencies = emergencies.filter((item) => item.status === 'new' || item.status === 'dispatched').slice(0, 4)

  const cards: StatCard[] = [
    {
      label: 'Pending bookings',
      value: stats.pendingAppointments,
      note: `${stats.todayAppointments} on the diary today`,
      href: '/admin/appointments',
      module: 'appointments',
      tone: 'accent',
    },
    {
      label: 'New quote requests',
      value: stats.newQuotes,
      note: 'Waiting for an estimate',
      href: '/admin/quotes',
      module: 'quotes',
    },
    {
      label: 'Roadside requests',
      value: stats.newEmergency,
      note: 'New, not yet dispatched',
      href: '/admin/emergency',
      module: 'emergency',
      tone: 'danger',
    },
    {
      label: 'Unread messages',
      value: stats.unreadMessages,
      note: 'From the contact form',
      href: '/admin/messages',
      module: 'messages',
    },
    {
      label: 'Live services',
      value: stats.activeServices,
      note: 'Shown on the website',
      href: '/admin/services',
      module: 'services',
    },
    {
      label: 'Published reviews',
      value: stats.publishedReviews,
      note: 'Live on the homepage rail',
      href: '/admin/reviews',
      module: 'reviews',
    },
    {
      label: 'Vehicles listed',
      value: stats.vehicles,
      note: 'Booking quick picks',
      href: '/admin/vehicles',
      module: 'vehicles',
    },
    {
      label: 'Admin accounts',
      value: stats.teamMembers,
      note: 'Admins and superadmins',
      href: '/admin/superadmin',
      superadminOnly: true,
    },
  ]

  const visibleCards = cards.filter((card) =>
    card.superadminOnly ? user.role === 'superadmin' : card.module ? canAccess(user, card.module) : true,
  )

  let deniedMessage = ''
  if (denied === 'superadmin') {
    deniedMessage = 'Team & access is restricted to superadmins.'
  } else if (isAdminModule(denied)) {
    deniedMessage = `You do not have access to ${moduleInfo(denied).label}. Ask the superadmin to enable that page for your account.`
  }

  const showAppointments = canAccess(user, 'appointments')
  const showQuotes = canAccess(user, 'quotes')
  const showEmergency = canAccess(user, 'emergency')

  return (
    <>
      <header className="adm-pagehead">
        <div>
          <h1 className="adm-title">Good to see you, {user.name.split(' ')[0]}.</h1>
          <p className="adm-sub">
            Everything moving through the workshop right now. Live counts refresh each time you open
            this page.
          </p>
        </div>
        <div className="adm-pagehead__actions">
          {canAccess(user, 'appointments') ? (
            <Link className="btn btn-accent btn-sm" href="/admin/appointments">
              Open the diary
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          ) : null}
          {canAccess(user, 'content') ? (
            <Link className="btn btn-ghost btn-sm" href="/admin/content">
              Edit site content
            </Link>
          ) : null}
        </div>
      </header>

      {deniedMessage ? (
        <p className="adm-banner" role="alert">
          {deniedMessage}
        </p>
      ) : null}

      {visibleCards.length === 0 ? (
        <p className="adm-banner adm-banner--note">
          Your account does not have any admin pages assigned yet. Ask the superadmin to enable the
          pages you need in Team &amp; access.
        </p>
      ) : (
        <section className="adm-stats" aria-label="Workshop at a glance">
          {visibleCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className={`adm-stat ${card.tone === 'accent' ? 'adm-stat--accent' : ''} ${card.tone === 'danger' ? 'adm-stat--danger' : ''}`}
            >
              <p className="adm-stat__label">{card.label}</p>
              <p className="adm-stat__value">{card.value}</p>
              <p className="adm-stat__note">{card.note}</p>
            </Link>
          ))}
        </section>
      )}

      <div className="adm-columns">
        {showAppointments ? (
          <section className="adm-card" aria-labelledby="overview-appointments">
            <div className="adm-card__head">
              <h2 className="adm-card__title" id="overview-appointments">
                Next on the diary
              </h2>
              <Link className="btn btn-ghost btn-sm" href="/admin/appointments">
                All appointments
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="adm-empty">
                <strong>The diary is clear</strong>
                <span>New bookings from the website will appear here.</span>
              </div>
            ) : (
              <div className="adm-list">
                {upcoming.map((item) => (
                  <div className="adm-list__item" key={item.id}>
                    <div className="adm-list__main">
                      <strong>
                        {formatBookingDate(item.date)} · {formatTimeLabel(item.time)}
                      </strong>
                      <span>
                        {item.name} — {item.serviceTitle} — {item.vehicleYear} {item.vehicleMake}{' '}
                        {item.vehicleModel}
                      </span>
                    </div>
                    <StatusPill status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        <div style={{ display: 'grid', gap: 18 }}>
          {showEmergency ? (
            <section className="adm-card" aria-labelledby="overview-emergency">
              <div className="adm-card__head">
                <h2 className="adm-card__title" id="overview-emergency">
                  Roadside board
                </h2>
                <Link className="btn btn-ghost btn-sm" href="/admin/emergency">
                  Open board
                </Link>
              </div>
              {activeEmergencies.length === 0 ? (
                <div className="adm-empty">
                  <strong>No open call-outs</strong>
                  <span>All quiet on the roadside right now.</span>
                </div>
              ) : (
                <div className="adm-list">
                  {activeEmergencies.map((item) => (
                    <div className="adm-list__item" key={item.id}>
                      <div className="adm-list__main">
                        <strong>
                          {item.assistance} — {item.name}
                        </strong>
                        <span>
                          {item.location} · {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      <StatusPill status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {showQuotes ? (
            <section className="adm-card" aria-labelledby="overview-quotes">
              <div className="adm-card__head">
                <h2 className="adm-card__title" id="overview-quotes">
                  Latest quote requests
                </h2>
                <Link className="btn btn-ghost btn-sm" href="/admin/quotes">
                  All quotes
                </Link>
              </div>
              {recentQuotes.length === 0 ? (
                <div className="adm-empty">
                  <strong>No quote requests yet</strong>
                  <span>Requests sent from the website appear here.</span>
                </div>
              ) : (
                <div className="adm-list">
                  {recentQuotes.map((item) => (
                    <div className="adm-list__item" key={item.id}>
                      <div className="adm-list__main">
                        <strong>
                          {item.name} — {item.vehicle}
                        </strong>
                        <span>
                          {item.code} · {item.serviceTitle}
                        </span>
                      </div>
                      <StatusPill status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </>
  )
}
