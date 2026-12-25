'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Search } from 'lucide-react'
import { updateAppointment } from '@/app/admin/actions'
import { AdminPageHead, Drawer, StatusPill } from '@/components/admin/ui'
import { formatBookingDate, formatDateTime, formatTimeLabel } from '@/lib/format'
import type { Appointment, AppointmentStatus } from '@/lib/types'

const TABS: { key: string; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function AppointmentsManager({ initial }: { initial: Appointment[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<AppointmentStatus>('pending')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const active = useMemo(() => items.find((item) => item.id === activeId) ?? null, [items, activeId])

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length }
    for (const item of items) map[item.status] = (map[item.status] ?? 0) + 1
    return map
  }, [items])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return items.filter((item) => {
      if (tab !== 'all' && item.status !== tab) return false
      if (!term) return true
      return [item.code, item.name, item.email, item.phone, item.serviceTitle, item.vehicleMake, item.vehicleModel]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [items, tab, query])

  const close = useCallback(() => setActiveId(null), [])

  function open(item: Appointment) {
    setActiveId(item.id)
    setStatus(item.status)
    setNotes(item.adminNotes ?? '')
    setError('')
    setSaved(false)
  }

  async function save() {
    if (!active || saving) return
    setSaving(true)
    setError('')
    setSaved(false)
    const result = await updateAppointment(active.id, { status, adminNotes: notes })
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setItems((previous) =>
      previous.map((item) =>
        item.id === active.id
          ? { ...item, status, adminNotes: notes, updatedAt: new Date().toISOString() }
          : item,
      ),
    )
    setSaved(true)
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Appointments"
        subtitle="Every booking made through the website. Open a row to move it through the workshop and add notes for the crew."
      />

      <div className="adm-toolbar">
        <div className="adm-tabs" role="group" aria-label="Filter by status">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              className="adm-tab"
              aria-pressed={tab === item.key}
              onClick={() => setTab(item.key)}
            >
              {item.label}
              <span>{counts[item.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search name, code, vehicle…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search appointments"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Booking</th>
              <th>Customer</th>
              <th>Vehicle</th>
              <th>Service</th>
              <th>Status</th>
              <th className="adm-table__right">Open</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <p className="adm-table__code">{item.code}</p>
                  <p className="adm-table__sub">
                    {formatBookingDate(item.date)} · {formatTimeLabel(item.time)}
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">{item.name}</p>
                  <p className="adm-table__sub">
                    {item.phone} · {item.email}
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">
                    {item.vehicleYear} {item.vehicleMake} {item.vehicleModel}
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">{item.serviceTitle}</p>
                  <p className="adm-table__sub">Sent {formatDateTime(item.createdAt)}</p>
                </td>
                <td>
                  <StatusPill status={item.status} />
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Open booking ${item.code}`}
                      onClick={() => open(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <div className="adm-empty">
            <strong>No appointments match</strong>
            <span>Try another status filter or clear the search.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={close}
        kicker={active ? `Booking ${active.code}` : 'Booking'}
        title={active ? `${active.name} · ${formatBookingDate(active.date)}` : 'Booking'}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={close}>
              Close
            </button>
            <div className="adm-drawer__foot-group">
              {saved ? <span className="adm-saved" role="status">Saved</span> : null}
              <button
                type="button"
                className="btn btn-accent btn-sm"
                aria-busy={saving}
                disabled={saving}
                onClick={save}
              >
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </>
        }
      >
        {active ? (
          <>
            <dl className="adm-kv">
              <div className="adm-kv__row">
                <dt>Reference</dt>
                <dd>{active.code}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Slot</dt>
                <dd>
                  {formatBookingDate(active.date)} · {formatTimeLabel(active.time)}
                </dd>
              </div>
              <div className="adm-kv__row">
                <dt>Service</dt>
                <dd>{active.serviceTitle}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Vehicle</dt>
                <dd>
                  {active.vehicleYear} {active.vehicleMake} {active.vehicleModel}
                </dd>
              </div>
              <div className="adm-kv__row">
                <dt>Phone</dt>
                <dd>{active.phone}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Email</dt>
                <dd>{active.email}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Requested</dt>
                <dd>{formatDateTime(active.createdAt)}</dd>
              </div>
            </dl>

            {active.notes ? (
              <div className="field">
                <span className="field-label">Customer notes</span>
                <p className="adm-message-text">{active.notes}</p>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="appt-status">Status</label>
              <select
                id="appt-status"
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as AppointmentStatus)}
              >
                <option value="pending">Pending — waiting to confirm</option>
                <option value="confirmed">Confirmed — slot agreed</option>
                <option value="in_progress">In progress — car is in the bay</option>
                <option value="completed">Completed — handed back</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <p className="field-hint">Cancelled slots are released back to the public booking calendar.</p>
            </div>

            <div className="field">
              <label htmlFor="appt-notes">Workshop notes</label>
              <textarea
                id="appt-notes"
                className="textarea"
                value={notes}
                maxLength={2000}
                placeholder="Parts ordered, technician assigned, customer called…"
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>

            {error ? (
              <p className="form-alert" role="alert">
                {error}
              </p>
            ) : null}
          </>
        ) : null}
      </Drawer>
    </>
  )
}
