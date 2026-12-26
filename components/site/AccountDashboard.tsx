
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Bell, CalendarDays, Car, Check, Clock, FileText, LogOut, Plus, Trash2, User } from 'lucide-react'
import { DetailsPopup, type PopupItem } from '@/components/site/DetailsPopup'
import { signOut } from '@/lib/auth-client'
import { formatBookingDate, formatDateTime, formatTimeLabel } from '@/lib/format'

export interface AccountAppointment {
  id: string; code: string; serviceTitle: string; date: string; time: string
  vehicle: string; notes: string; status: string; createdAt: string
}
export interface AccountQuote {
  id: string; code: string; vehicle: string; serviceTitle: string; status: string
  estimate: string; estimateNotes: string; createdAt: string
}
export interface AccountVehicle {
  id: string; make: string; model: string; year: string; plate: string; notes: string
}
export interface AccountNotification {
  id: string; title: string; body: string; href: string; read: boolean; createdAt: string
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
  pending: 'Pending confirmation', confirmed: 'Confirmed', in_progress: 'In progress',
  completed: 'Completed', cancelled: 'Cancelled', new: 'New', reviewing: 'Reviewing',
  quoted: 'Quoted', accepted: 'Accepted', declined: 'Declined', closed: 'Closed',
}

const VEHICLE_FIELDS = [
  ['make', 'Make', 'e.g. Toyota'],
  ['model', 'Model', 'e.g. Camry'],
  ['year', 'Year (optional)', 'e.g. 2016'],
  ['plate', 'Plate number (optional)', 'e.g. LSD 123 AB'],
  ['notes', 'Notes (optional)', 'Colour, engine, anything worth remembering'],
] as const

const EMPTY_VEHICLE = { make: '', model: '', year: '', plate: '', notes: '' }

function StatusBadge({ status }: { status: string }) {
  const tone = ['confirmed', 'in_progress', 'quoted', 'accepted'].includes(status)
    ? 'blue'
    : status === 'completed'
      ? 'green'
      : ['pending', 'new', 'reviewing'].includes(status)
        ? 'amber'
        : 'grey'
  return (
    <span className={`status-pill status-pill--${tone}`}>
      {STATUS_LABEL[status] ?? status.replace(/_/g, ' ')}
    </span>
  )
}

function AppointmentCard({ item, past }: { item: AccountAppointment; past?: boolean }) {
  const date = new Date(`${item.date}T00:00:00`)
  const valid = !Number.isNaN(date.getTime())
  return (
    <article className={`acct-card${past ? ' acct-card--past' : ''}`}>
      <div className="acct-card__date" aria-hidden="true">
        <span>{valid ? date.toLocaleDateString('en-US', { month: 'short' }) : '—'}</span>
        <strong>{valid ? date.getDate() : '•'}</strong>
      </div>
      <div className="acct-card__body">
        <div className="acct-card__top">
          <h3>{item.serviceTitle}</h3>
          <StatusBadge status={item.status} />
        </div>
        <p className="acct-card__meta">
          <Clock size={14} aria-hidden="true" />
          {formatBookingDate(item.date)} · {formatTimeLabel(item.time)}
        </p>
        <p className="acct-card__meta">
          <Car size={14} aria-hidden="true" />
          {item.vehicle || 'Vehicle details saved with the booking'}
        </p>
        {!past && item.notes ? <p className="acct-card__notes">{item.notes}</p> : null}
        <p className="acct-card__ref">Reference {item.code}</p>
      </div>
    </article>
  )
}

export function AccountDashboard({ data }: { data: AccountData }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('appointments')
  const [popup, setPopup] = useState<PopupItem | null>(null)
  const [vehicles, setVehicles] = useState(data.vehicles)
  const [notifications, setNotifications] = useState(data.notifications)
  const [signingOut, setSigningOut] = useState(false)

  const [vehicleForm, setVehicleForm] = useState(EMPTY_VEHICLE)
  const [vehicleErrors, setVehicleErrors] = useState<Record<string, string>>({})
  const [vehicleMessage, setVehicleMessage] = useState('')
  const [savingVehicle, setSavingVehicle] = useState(false)
  const [busyVehicleId, setBusyVehicleId] = useState('')

  const [profile, setProfile] = useState({ name: data.user.name, phone: data.user.phone })
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [profileMessage, setProfileMessage] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const { appointments, quotes } = data
  const unread = notifications.filter((item) => !item.read).length
  const isDone = (status: string) => ['completed', 'cancelled'].includes(status)
  const upcoming = appointments.filter((item) => !isDone(item.status))
  const history = appointments.filter((item) => isDone(item.status))

  // Email links such as /account?tab=quotes&quote=CODE open the right place.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const wanted = params.get('tab')
    if (TABS.some((t) => t.key === wanted)) setTab(wanted as TabKey)
    const code = params.get('quote')
    if (code) setPopup({ title: `Quote ${code}`, code })
  }, [])

  function closePopup() {
    setPopup(null)
    window.history.replaceState(null, '', window.location.pathname)
  }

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

  async function addVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingVehicle) return
    setVehicleMessage('')
    const next: Record<string, string> = {}
    if (!vehicleForm.make.trim()) next.make = 'Add the make.'
    if (!vehicleForm.model.trim()) next.model = 'Add the model.'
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
        setVehicleErrors(result?.fields ?? {})
        setVehicleMessage(result?.error || 'We could not save that vehicle. Try again.')
        return
      }
      setVehicleForm(EMPTY_VEHICLE)
      setVehicleMessage('Vehicle saved.')
      const list = await fetch('/api/account/vehicles').then((r) => r.json()).catch(() => null)
      if (list?.ok) setVehicles(list.vehicles as AccountVehicle[])
      router.refresh()
    } catch {
      setVehicleMessage('Network error. Please try again.')
    } finally {
      setSavingVehicle(false)
    }
  }

  async function removeVehicle(id: string) {
    if (busyVehicleId || !window.confirm('Remove this vehicle from My garage?')) return
    setBusyVehicleId(id)
    try {
      const response = await fetch('/api/account/vehicles', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (response.ok) setVehicles((previous) => previous.filter((item) => item.id !== id))
      else setVehicleMessage('Could not remove that vehicle. Try again.')
    } catch {
      setVehicleMessage('Network error. Please try again.')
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
        setProfileErrors(result?.fields ?? {})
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
    await fetch('/api/account/notifications', { method: 'POST' }).catch(() => {})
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
        {[
          ['Upcoming', upcoming.length],
          ['Quotes', quotes.length],
          ['Saved vehicles', vehicles.length],
          ['Unread updates', unread],
        ].map(([label, value]) => (
          <div className="acct-stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="acct-tabs" role="tablist" aria-label="My garage sections">
        {TABS.map(({ key, label, Icon }) => (
          <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={tab === key}
            aria-controls={`panel-${key}`} className={`acct-tab${tab === key ? ' is-active' : ''}`}
            onClick={() => setTab(key)}>
            <Icon size={16} aria-hidden="true" />
            {label}
            {key === 'notifications' && unread > 0 ? <span className="acct-tab__badge">{unread}</span> : null}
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
                <Link className="btn btn-accent btn-sm" href="/book">Book a service</Link>
              </div>
            ) : (
              <div className="acct-list">
                {upcoming.map((item) => <AppointmentCard key={item.id} item={item} />)}
              </div>
            )}
            <h2 className="acct-section__title acct-section__title--spaced">Service history</h2>
            {history.length === 0 ? (
              <div className="acct-empty acct-empty--quiet">
                <p>Completed services and their records will collect here.</p>
              </div>
            ) : (
              <div className="acct-list">
                {history.map((item) => <AppointmentCard key={item.id} item={item} past />)}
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
                <Link className="btn btn-accent btn-sm" href="/quote">Request a quote</Link>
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
                          {item.serviceTitle && item.serviceTitle !== 'Not sure yet' ? item.serviceTitle : 'Quote request'}
                        </h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="acct-card__meta">
                        <Car size={14} aria-hidden="true" />
                        {item.vehicle}
                      </p>
                      {item.estimate ? (
                        <p className="acct-card__estimate">Estimate: <strong>{item.estimate}</strong></p>
                      ) : null}
                      {item.estimateNotes ? <p className="acct-card__notes">{item.estimateNotes}</p> : null}
                      <button type="button" className="btn btn-ghost btn-sm"
                        onClick={() => setPopup({ title: `Quote ${item.code}`, code: item.code })}>
                        View details and photos
                      </button>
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
                {vehicles.map((v) => (
                  <article className="acct-card acct-card--vehicle" key={v.id}>
                    <div className="acct-card__date acct-card__date--doc" aria-hidden="true">
                      <Car size={20} />
                    </div>
                    <div className="acct-card__body">
                      <div className="acct-card__top">
                        <h3>{v.year} {v.make} {v.model}</h3>
                        <button type="button" className="acct-iconbtn" aria-label={`Remove ${v.make} ${v.model}`}
                          onClick={() => removeVehicle(v.id)} disabled={busyVehicleId === v.id}>
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                      {v.plate ? <p className="acct-card__meta">Plate · {v.plate}</p> : null}
                      {v.notes ? <p className="acct-card__notes">{v.notes}</p> : null}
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
                {VEHICLE_FIELDS.map(([key, label, placeholder]) => (
                  <div className={`field${key === 'notes' ? ' acct-form__wide' : ''}`} key={key}>
                    <label htmlFor={`veh-${key}`}>{label}</label>
                    <input id={`veh-${key}`} className="input" placeholder={placeholder}
                      inputMode={key === 'year' ? 'numeric' : undefined} value={vehicleForm[key]}
                      aria-invalid={Boolean(vehicleErrors[key])}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, [key]: e.target.value })} />
                    {vehicleErrors[key] ? <p className="field-error">{vehicleErrors[key]}</p> : null}
                  </div>
                ))}
              </div>
              {vehicleMessage ? <p className="form-note" role="status">{vehicleMessage}</p> : null}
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
                <p>Booking confirmations, quote updates and service reminders will appear here.</p>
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
                    <button type="button" className="btn btn-ghost btn-sm"
                      onClick={() => setPopup({ title: item.title, body: item.body })}>
                      Open
                    </button>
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
                  <input id="profile-name" className="input" value={profile.name} autoComplete="name"
                    aria-invalid={Boolean(profileErrors.name)}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                  {profileErrors.name ? <p className="field-error">{profileErrors.name}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="profile-email">Email</label>
                  <input id="profile-email" className="input" value={data.user.email} readOnly disabled />
                  <p className="field-hint">Contact the workshop if you need to change your email.</p>
                </div>
                <div className="field">
                  <label htmlFor="profile-phone">Phone (optional)</label>
                  <input id="profile-phone" className="input" type="tel" value={profile.phone} autoComplete="tel"
                    placeholder="+234 …" aria-invalid={Boolean(profileErrors.phone)}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                  {profileErrors.phone ? <p className="field-error">{profileErrors.phone}</p> : null}
                </div>
              </div>
              {profileMessage ? <p className="form-note" role="status">{profileMessage}</p> : null}
              <button type="submit" className="btn btn-accent" aria-busy={savingProfile} disabled={savingProfile}>
                {savingProfile ? 'Saving…' : 'Save profile'}
              </button>
            </form>
          </div>
        ) : null}
      </div>

      {popup ? <DetailsPopup item={popup} onClose={closePopup} /> : null}
    </div>
  )
}
