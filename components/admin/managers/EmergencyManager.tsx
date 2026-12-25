'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Pencil, Search } from 'lucide-react'
import { updateEmergency } from '@/app/admin/actions'
import { AdminPageHead, Drawer, StatusPill } from '@/components/admin/ui'
import { formatDateTime } from '@/lib/format'
import type { EmergencyRequest, EmergencyStatus } from '@/lib/types'

const TABS: { key: string; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function EmergencyManager({ initial }: { initial: EmergencyRequest[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<EmergencyStatus>('new')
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
      return [item.code, item.name, item.phone, item.location, item.assistance, item.vehicle]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [items, tab, query])

  const close = useCallback(() => setActiveId(null), [])

  function open(item: EmergencyRequest) {
    setActiveId(item.id)
    setStatus(item.status)
    setError('')
    setSaved(false)
  }

  async function save() {
    if (!active || saving) return
    setSaving(true)
    setError('')
    setSaved(false)
    const result = await updateEmergency(active.id, { status })
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setItems((previous) =>
      previous.map((item) =>
        item.id === active.id ? { ...item, status, updatedAt: new Date().toISOString() } : item,
      ),
    )
    setSaved(true)
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Roadside requests"
        subtitle="Emergency call-outs submitted from the website, newest first. Call the driver straight away, then move the request to dispatched or resolved."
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
            placeholder="Search caller, location, code…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search roadside requests"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Caller</th>
              <th>Assistance &amp; location</th>
              <th>Status</th>
              <th className="adm-table__right">Open</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <p className="adm-table__code">{item.code}</p>
                  <p className="adm-table__sub">{formatDateTime(item.createdAt)}</p>
                </td>
                <td>
                  <p className="adm-table__main">{item.name}</p>
                  <p className="adm-table__sub">
                    <a href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}>{item.phone}</a>
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">{item.assistance}</p>
                  <p className="adm-table__sub">{item.location}</p>
                </td>
                <td>
                  <StatusPill status={item.status} />
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Open roadside request ${item.code}`}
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
            <strong>No roadside requests</strong>
            <span>Emergency requests from the website land here instantly.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={close}
        kicker={active ? `Roadside ${active.code}` : 'Roadside'}
        title={active ? `${active.assistance} · ${active.name}` : 'Roadside request'}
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
                {saving ? 'Saving…' : 'Save status'}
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
                <dt>Received</dt>
                <dd>{formatDateTime(active.createdAt)}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Caller</dt>
                <dd>{active.name}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${active.phone.replace(/[^0-9+]/g, '')}`}>{active.phone}</a>
                </dd>
              </div>
              <div className="adm-kv__row">
                <dt>Assistance</dt>
                <dd>{active.assistance}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Vehicle</dt>
                <dd>{active.vehicle || '—'}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Location</dt>
                <dd>{active.location}</dd>
              </div>
              {active.lat !== null && active.lng !== null ? (
                <div className="adm-kv__row">
                  <dt>Coordinates</dt>
                  <dd>
                    <a
                      href={`https://maps.google.com/?q=${active.lat},${active.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'underline' }}
                    >
                      <MapPin size={14} aria-hidden="true" />
                      {active.lat.toFixed(5)}, {active.lng.toFixed(5)}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>

            {active.description ? (
              <div className="field">
                <span className="field-label">Extra details</span>
                <p className="adm-message-text">{active.description}</p>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="road-status">Status</label>
              <select
                id="road-status"
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as EmergencyStatus)}
              >
                <option value="new">New — call the driver</option>
                <option value="dispatched">Dispatched — help is on the way</option>
                <option value="resolved">Resolved — driver safe</option>
                <option value="cancelled">Cancelled — false alarm or duplicate</option>
              </select>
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
