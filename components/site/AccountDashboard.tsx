'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Car,
  Check,
  Clock,
  FileText,
  LogOut,
  Plus,
  Trash2,
  User,
} from 'lucide-react'
import { signOut } from '@/lib/auth-client'
import { formatBookingDate, formatDateTime, formatTimeLabel } from '@/lib/format'

export interface AccountAppointment {
  id: string
  code: string
  serviceTitle: string
  date: string
  time: string
  vehicle: string
  notes: string
  status: string
  createdAt: string
}

export interface AccountQuote {
  id: string
  code: string
  vehicle: string
  serviceTitle: string
  status: string
  estimate: string
  estimateNotes: string
  createdAt: string
}

export interface AccountVehicle {
  id: string
  make: string
  model: string
  year: string
  plate: string
  notes: string
}

export interface AccountNotification {
  id: string
  title: string
  body: string
  href: string
  read: boolean
  createdAt: string
}

export interface AccountData {
  user: { id: string; name: string; email: string; phone: string }
  appointments: AccountAppointment[]
  quotes: AccountQuote[]
  vehicles: AccountVehicle[]
  notifications: AccountNotification[]
}

const TABS = [
  { key: 'appointments', label: 'Appointments', Icon: CalendarDays },
  { key: 'quotes', label: 'My quotes', Icon: FileText },
  { key: 'vehicles', label: 'My vehicles', Icon: Car },
  { key: 'notifications', label: 'Notifications', Icon: Bell },
  { key: 'profile', label: 'Profile', Icon: User },
] as const

type TabKey = (typeof TABS)[number]['key']

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending confirmation',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  new: 'New',
  reviewing: 'Reviewing',
  quoted: 'Quoted',
  accepted: 'Accepted',
  declined: 'Declined',
  closed: 'Closed',
}

function statusLabel(status: string) {
  return STATUS_LABEL[status] ?? status.replace(/_/g, ' ')
}

function statusTone(status: string) {
  if (['confirmed', 'in_progress', 'quoted', 'accepted'].includes(status)) return 'blue'
  if (['completed'].includes(status)) return 'green'
  if (['pending', 'new', 'reviewing'].includes(status)) return 'amber'
  return 'grey'
}

function DateBlock({ value }: { value: string }) {
  const date = value ? new Date(`${value}T00:00:00`) : null
  const valid = date && !Number.isNaN(date.getTime())
  return (
    <div className="acct-card__date" aria-hidden="true">
      <span>{valid ? date.toLocaleDateString('en-US', { month: 'short' }) : '—'}</span>
      <strong>{valid ? date.getDate() : '•'}</strong>
    </div>
  )
}

export function AccountDashboard({ data }: { data: AccountData }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('appointments')
  const [appointments, setAppointments] = useState(data.appointments)
  const [quotes] = useState(data.quotes)
  const [vehicles, setVehicles] = useState(data.vehicles)
  const [notifications, setNotifications] = useState(data.notifications)
  const [signingOut, setSigningOut] = useState(false)

  const [vehicleForm, setVehicleForm] = useState({ make: '', model: '', year: '', plate: '', notes: '' })
  const [vehicleErrors, setVehicleErrors] = useState<Record<string, string>>({})
  const [vehicleMessage, setVehicleMessage] = useState('')
  const [savingVehicle, setSavingVehicle] = useState(false)
  const [busyVehicleId, setBusyVehicleId] = useState('')

  const [profile, setProfile] = useState({ name: data.user.name, phone: data.user.phone })
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [profileMessage, setProfileMessage] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const unread = notifications.filter((item) => !item.read).length
  const upcoming = useMemo(
    () => appointments.filter((item) => !['completed', 'cancelled'].includes(item.status)),
    [appointments],
  )
  const history = useMemo(
    () => appointments.filter((item) => ['completed', 'cancelled'].includes(item.status)),
    [appointments],
  )

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
    } catch {
      // Send the visitor home even if the request fails.
    }
    router.replace('/')
    router.refresh()
  }

  async function refreshVehicles() {
    try {
      const response = await fetch('/api/account/vehicles')
      const result = await response.json().catch(() => null)
      if (response.ok && result?.ok) setVehicles(result.vehicles as AccountVehicle[])
    } catch {
      // Keep the list we already have.
    }
  }

  async function addVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingVehicle) return
    setVehicleMessage('')
    const next: Record<string, string> = {}
    if (vehicleForm.make.trim().length < 1) next.make = 'Add the make.'
    if (vehicleForm.model.trim().length < 1) next.model = 'Add the model.'
    if (vehicleForm.year && !/^(19|20)\d{2}$/.test(vehicleForm.year.trim())) next.year = 'Use a four-digit year.'
    setVehicleErrors(next)
    if (Object.keys(next).length > 0) return

    setSavingVehicle(true)
    try {
      const response = await fetch('/api/account/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehicleForm),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || !result?.ok) {
        setVehicleErrors((result?.fields ?? {}) as Record<string, string>)
        setVehicleMessage(result?.error || 'We could not save that vehicle. Try again.')
        return
      }
      setVehicleForm({ make: '', model: '', year: '', plate: '', notes: '' })
      setVehicleMessage('Vehicle saved.')
      await refreshVehicles()
      router.refresh()
    } catch {
      setVehicleMessage('Network error. Please try again.')
    } finally {
      setSavingVehicle(false)
    }
  }

  async function removeVehicle(id: string) {
    if (busyVehicleId) return
    if (!window.confirm('Remove this vehicle from My garage?')) return
    setBusyVehicleId(id)
    try {
      const response = await fetch('/api/account/vehicles', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (response.ok) setVehicles((previous) => previous.filter((item) => item.id !== id))
    } finally {
      setBusyVehicleId('')
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingProfile) return
    setProfileMessage('')
    setSavingProfile(true)
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || !result?.ok) {
        setProfileErrors((result?.fields ?? {}) as Record<string, string>)
        setProfileMessage(result?.error || 'We could not update your profile. Try again.')
        return
      }
      setProfileErrors({})
      setProfileMessage('Profile updated.')
      router.refresh()
    } catch {
      setProfileMessage('Network error. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function markAllRead() {
    setNotifications((previous) => previous.map((item) => ({ ...item, read: true })))
    try {
      await fetch('/api/account/notifications', { method: 'POST' })
    } catch {
      // Optimistic update is fine; the next visit retries.
    }
  }

  return (
    <div className="shell acct">
      <header className="acct-head">
        <div>
          <p className="eyebrow">My garage</p>
          <h1 className="display display-lg">Hello, {data.user.name.split(' ')[0] || 'there'}.</h1>
          <p className="lead">
            Every booking, quote, vehicle and reminder in one place. Booking never requires an
            account — this is just here when you want it.
          </p>
        </div>
        <div className="acct-head__actions">
          <Link className="btn btn-accent" href="/book">
            Book a service
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" className="btn btn-ghost" onClick={handleSignOut} disabled={signingOut}>
            <LogOut size={16} aria-hidden="true" />
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>

      <div className="acct-stats">
        <div className="acct-stat">
          <span>Upcoming</span>
          <strong>{upcoming.length}</strong>
        </div>
        <div className="acct-stat">
          <span>Quotes</span>
          <strong>{quotes.length}</strong>
        </div>
        <div className="acct-stat">
          <span>Saved vehicles</span>
          <strong>{vehicles.length}</strong>
        </div>
        <div className="acct-stat">
          <span>Unread updates</span>
          <strong>{unread}</strong>
        </div>
      </div>

      <div className="acct-tabs" role="tablist" aria-label="My garage sections">
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`panel-${key}`}
            className={`acct-tab${tab === key ? ' is-active' : ''}`}
            onClick={() => setTab(key)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
            {key === 'notifications' && unread > 0 ? (
              <span className="acct-tab__badge">{unread}</span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="acct-panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'appointments' ? (
          <div className="acct-section">
            <h2 className="acct-section__title">Upcoming appointments</h2>
            {upcoming.length === 0 ? (
              <div className="acct-empty">
                <strong>No upcoming bookings</strong>
                <p>When you book a service it shows up here with its reference code and status.</p>
                <Link className="btn btn-accent btn-sm" href="/book">
                  Book a service <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="acct-list">
                {upcoming.map((item) => (
                  <article className="acct-card" key={item.id}>
                    <DateBlock value={item.date} />
                    <div className="acct-card__body">
                      <div className="acct-card__top">
                        <h3>{item.serviceTitle}</h3>
                        <span className={`status-pill status-pill--${statusTone(item.status)}`}>
                          {statusLabel(item.status)}
                        </span>
                      </div>
                      <p className="acct-card__meta">
                        <Clock size={14} aria-hidden="true" />
                        {formatBookingDate(item.date)} · {formatTimeLabel(item.time)}
                      </p>
                      <p className="acct-card__meta">
                        <Car size={14} aria-hidden="true" />
                        {item.vehicle || 'Vehicle details saved with the booking'}
                      </p>
                      {item.notes ? <p className="acct-card__notes">{item.notes}</p> : null}
                      <p className="acct-card__ref">Reference {item.code}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <h2 className="acct-section__title acct-section__title--spaced">Service history</h2>
            {history.length === 0 ? (
              <div className="acct-empty acct-empty--quiet">
                <p>Completed services and their records will collect here.</p>
              </div>
            ) : (
              <div className="acct-list">
                {history.map((item) => (
                  <article className="acct-card acct-card--past" key={item.id}>
                    <DateBlock value={item.date} />
                    <div className="acct-card__body">
                      <div className="acct-card__top">
                        <h3>{item.serviceTitle}</h3>
                        <span className={`status-pill status-pill--${statusTone(item.status)}`}>
                          {statusLabel(item.status)}
                        </span>
                      </div>
                      <p className="acct-card__meta">
                        <Clock size={14} aria-hidden="true" />
                        {formatBookingDate(item.date)} · {formatTimeLabel(item.time)}
                      </p>
                      <p className="acct-card__meta">
                        <Car size={14} aria-hidden="true" />
                        {item.vehicle}
                      </p>
                      <p className="acct-card__ref">Reference {item.code}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {tab === 'quotes' ? (
          <div className="acct-section">
            <h2 className="acct-section__title">Quote requests</h2>
            {quotes.length === 0 ? (
              <div className="acct-empty">
                <strong>No quote requests yet</strong>
                <p>Send photos and a description and a technician will reply with a fixed price.</p>
                <Link className="btn btn-accent btn-sm" href="/quote">
                  Request a quote <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="acct-list">
                {quotes.map((item) => (
                  <article className="acct-card" key={item.id}>
                    <div className="acct-card__date acct-card__date--doc" aria-hidden="true">
                      <FileText size={20} />
                    </div>
                    <div className="acct-card__body">
                      <div className="acct-card__top">
                        <h3>
                          {item.serviceTitle && item.serviceTitle !== 'Not sure yet'
                            ? item.serviceTitle
                            : 'Quote request'}
                        </h3>
                        <span className={`status-pill status-pill--${statusTone(item.status)}`}>
                          {statusLabel(item.status)}
                        </span>
                      </div>
                      <p className="acct-card__meta">
                        <Car size={14} aria-hidden="true" />
                        {item.vehicle}
                      </p>
                      {item.estimate ? (
                        <p className="acct-card__estimate">
                          Estimate: <strong>{item.estimate}</strong>
                        </p>
                      ) : null}
                      {item.estimateNotes ? <p className="acct-card__notes">{item.estimateNotes}</p> : null}
                      <p className="acct-card__ref">
                        Reference {item.code} · sent {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {tab === 'vehicles' ? (
          <div className="acct-section">
            <h2 className="acct-section__title">My vehicles</h2>
            {vehicles.length === 0 ? (
              <div className="acct-empty acct-empty--quiet">
                <p>Save the cars you bring to the workshop — it makes booking and follow-ups faster.</p>
              </div>
            ) : (
              <div className="acct-list acct-list--vehicles">
                {vehicles.map((vehicle) => (
                  <article className="acct-card acct-card--vehicle" key={vehicle.id}>
                    <div className="acct-card__date acct-card__date--doc" aria-hidden="true">
                      <Car size={20} />
                    </div>
                    <div className="acct-card__body">
                      <div className="acct-card__top">
                        <h3>
                          {vehicle.year ? `${vehicle.year} ` : ''}
                          {vehicle.make} {vehicle.model}
                        </h3>
                        <button
                          type="button"
                          className="acct-iconbtn"
                          aria-label={`Remove ${vehicle.make} ${vehicle.model}`}
                          onClick={() => removeVehicle(vehicle.id)}
                          disabled={busyVehicleId === vehicle.id}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                      {vehicle.plate ? <p className="acct-card__meta">Plate · {vehicle.plate}</p> : null}
                      {vehicle.notes ? <p className="acct-card__notes">{vehicle.notes}</p> : null}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <form className="acct-form" onSubmit={addVehicle} noValidate>
              <h3 className="acct-form__title">
                <Plus size={16} aria-hidden="true" /> Add a vehicle
              </h3>
              <div className="acct-form__grid">
                <div className="field">
                  <label htmlFor="veh-make">Make</label>
                  <input
                    id="veh-make"
                    className="input"
                    value={vehicleForm.make}
                    aria-invalid={Boolean(vehicleErrors.make)}
                    onChange={(event) => setVehicleForm({ ...vehicleForm, make: event.target.value })}
                    placeholder="e.g. Toyota"
                  />
                  {vehicleErrors.make ? <p className="field-error">{vehicleErrors.make}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="veh-model">Model</label>
                  <input
                    id="veh-model"
                    className="input"
                    value={vehicleForm.model}
                    aria-invalid={Boolean(vehicleErrors.model)}
                    onChange={(event) => setVehicleForm({ ...vehicleForm, model: event.target.value })}
                    placeholder="e.g. Camry"
                  />
                  {vehicleErrors.model ? <p className="field-error">{vehicleErrors.model}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="veh-year">
                    Year <span className="field-hint">(optional)</span>
                  </label>
                  <input
                    id="veh-year"
                    className="input"
                    inputMode="numeric"
                    value={vehicleForm.year}
                    aria-invalid={Boolean(vehicleErrors.year)}
                    onChange={(event) => setVehicleForm({ ...vehicleForm, year: event.target.value })}
                    placeholder="e.g. 2016"
                  />
                  {vehicleErrors.year ? <p className="field-error">{vehicleErrors.year}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="veh-plate">
                    Plate number <span className="field-hint">(optional)</span>
                  </label>
                  <input
                    id="veh-plate"
                    className="input"
                    value={vehicleForm.plate}
                    onChange={(event) => setVehicleForm({ ...vehicleForm, plate: event.target.value })}
                    placeholder="e.g. LSD 123 AB"
                  />
                </div>
                <div className="field acct-form__wide">
                  <label htmlFor="veh-notes">
                    Notes <span className="field-hint">(optional)</span>
                  </label>
                  <input
                    id="veh-notes"
                    className="input"
                    value={vehicleForm.notes}
                    onChange={(event) => setVehicleForm({ ...vehicleForm, notes: event.target.value })}
                    placeholder="Colour, engine, anything worth remembering"
                  />
                </div>
              </div>
              {vehicleMessage ? (
                <p className="form-note" role="status">
                  {vehicleMessage}
                </p>
              ) : null}
              <button type="submit" className="btn btn-accent" aria-busy={savingVehicle} disabled={savingVehicle}>
                {savingVehicle ? 'Saving…' : 'Save vehicle'}
              </button>
            </form>
          </div>
        ) : null}

        {tab === 'notifications' ? (
          <div className="acct-section">
            <div className="acct-section__head">
              <h2 className="acct-section__title">Notifications</h2>
              {unread > 0 ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead}>
                  <Check size={15} aria-hidden="true" />
                  Mark all as read
                </button>
              ) : null}
            </div>
            {notifications.length === 0 ? (
              <div className="acct-empty">
                <strong>Nothing yet</strong>
                <p>
                  Booking confirmations, quote updates and service reminders will appear here.
                </p>
              </div>
            ) : (
              <ul className="acct-notes">
                {notifications.map((item) => (
                  <li key={item.id} className={`acct-note${item.read ? '' : ' is-unread'}`}>
                    <span className="acct-note__dot" aria-hidden="true" />
                    <div>
                      <p className="acct-note__title">{item.title}</p>
                      <p className="acct-note__body">{item.body}</p>
                      <p className="acct-note__time">{formatDateTime(item.createdAt)}</p>
                    </div>
                    {item.href ? (
                      <Link className="acct-note__link" href={item.href}>
                        Open <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {tab === 'profile' ? (
          <div className="acct-section">
            <h2 className="acct-section__title">Profile</h2>
            <form className="acct-form" onSubmit={saveProfile} noValidate>
              <div className="acct-form__grid">
                <div className="field">
                  <label htmlFor="profile-name">Full name</label>
                  <input
                    id="profile-name"
                    className="input"
                    value={profile.name}
                    autoComplete="name"
                    aria-invalid={Boolean(profileErrors.name)}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  />
                  {profileErrors.name ? <p className="field-error">{profileErrors.name}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="profile-email">Email</label>
                  <input id="profile-email" className="input" value={data.user.email} readOnly disabled />
                  <p className="field-hint">Contact the workshop if you need to change your email.</p>
                </div>
                <div className="field">
                  <label htmlFor="profile-phone">
                    Phone <span className="field-hint">(optional)</span>
                  </label>
                  <input
                    id="profile-phone"
                    className="input"
                    type="tel"
                    value={profile.phone}
                    autoComplete="tel"
                    aria-invalid={Boolean(profileErrors.phone)}
                    onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                    placeholder="+234 …"
                  />
                  {profileErrors.phone ? <p className="field-error">{profileErrors.phone}</p> : null}
                </div>
              </div>
              {profileMessage ? (
                <p className="form-note" role="status">
                  {profileMessage}
                </p>
              ) : null}
              <button type="submit" className="btn btn-accent" aria-busy={savingProfile} disabled={savingProfile}>
                {savingProfile ? 'Saving…' : 'Save profile'}
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  )
}
