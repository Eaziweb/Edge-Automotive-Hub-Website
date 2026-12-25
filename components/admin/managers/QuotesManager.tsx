'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Search } from 'lucide-react'
import { updateQuote } from '@/app/admin/actions'
import { AdminPageHead, Drawer, StatusPill } from '@/components/admin/ui'
import { formatDateTime } from '@/lib/format'
import type { Quote, QuoteStatus } from '@/lib/types'

const TABS: { key: string; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'reviewing', label: 'Reviewing' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'declined', label: 'Declined' },
  { key: 'closed', label: 'Closed' },
]

export function QuotesManager({ initial }: { initial: Quote[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<QuoteStatus>('new')
  const [estimate, setEstimate] = useState('')
  const [estimateNotes, setEstimateNotes] = useState('')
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
      return [item.code, item.name, item.email, item.phone, item.vehicle, item.serviceTitle]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [items, tab, query])

  const close = useCallback(() => setActiveId(null), [])

  function open(item: Quote) {
    setActiveId(item.id)
    setStatus(item.status)
    setEstimate(item.estimate ?? '')
    setEstimateNotes(item.estimateNotes ?? '')
    setError('')
    setSaved(false)
  }

  async function save() {
    if (!active || saving) return
    setSaving(true)
    setError('')
    setSaved(false)
    const result = await updateQuote(active.id, { status, estimate, estimateNotes })
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setItems((previous) =>
      previous.map((item) =>
        item.id === active.id
          ? { ...item, status, estimate, estimateNotes, updatedAt: new Date().toISOString() }
          : item,
      ),
    )
    setSaved(true)
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Quote requests"
        subtitle="Photos, descriptions and vehicle details sent from the quote form. Add a fixed estimate and move the request through to accepted or declined."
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
            placeholder="Search name, vehicle, code…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search quote requests"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Quote</th>
              <th>Customer</th>
              <th>Vehicle &amp; service</th>
              <th>Estimate</th>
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
                    {item.phone} · {item.email}
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">{item.vehicle}</p>
                  <p className="adm-table__sub">{item.serviceTitle}</p>
                </td>
                <td>
                  <p className="adm-table__main">{item.estimate || '—'}</p>
                  {item.photos.length > 0 ? (
                    <p className="adm-table__sub">{item.photos.length} photo{item.photos.length === 1 ? '' : 's'}</p>
                  ) : null}
                </td>
                <td>
                  <StatusPill status={item.status} />
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Open quote ${item.code}`}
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
            <strong>No quote requests match</strong>
            <span>Try another status or clear the search.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={close}
        kicker={active ? `Quote ${active.code}` : 'Quote'}
        title={active ? `${active.name} · ${active.vehicle}` : 'Quote request'}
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
                {saving ? 'Saving…' : 'Save quote'}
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
                <dt>Customer</dt>
                <dd>{active.name}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${active.phone.replace(/[^0-9+]/g, '')}`}>{active.phone}</a>
                </dd>
              </div>
              <div className="adm-kv__row">
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${active.email}`}>{active.email}</a>
                </dd>
              </div>
              <div className="adm-kv__row">
                <dt>Vehicle</dt>
                <dd>{active.vehicle}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Service</dt>
                <dd>{active.serviceTitle}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Received</dt>
                <dd>{formatDateTime(active.createdAt)}</dd>
              </div>
            </dl>

            <div className="field">
              <span className="field-label">Customer description</span>
              <p className="adm-message-text">{active.description}</p>
            </div>

            {active.photos.length > 0 ? (
              <div className="field">
                <span className="field-label">Photos</span>
                <div className="adm-photo-grid">
                  {active.photos.map((photo, index) => (
                    <a key={photo} href={photo} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${index + 1}`}>
                      <Image src={photo} alt={`Customer photo ${index + 1}`} fill sizes="96px" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="quote-status">Status</label>
              <select
                id="quote-status"
                className="select"
                value={status}
                onChange={(event) => setStatus(event.target.value as QuoteStatus)}
              >
                <option value="new">New — needs review</option>
                <option value="reviewing">Reviewing — checking details</option>
                <option value="quoted">Quoted — estimate sent</option>
                <option value="accepted">Accepted — customer approved</option>
                <option value="declined">Declined — customer went elsewhere</option>
                <option value="closed">Closed — no action needed</option>
              </select>
            </div>

            <div className="adm-grid2">
              <div className="field">
                <label htmlFor="quote-estimate">Estimate</label>
                <input
                  id="quote-estimate"
                  className="input"
                  value={estimate}
                  maxLength={120}
                  placeholder="e.g. $640 incl. parts & labour"
                  onChange={(event) => setEstimate(event.target.value)}
                />
                <p className="field-hint">Shown on the quote record for your team.</p>
              </div>
              <div className="field">
                <label htmlFor="quote-notes">Estimate notes</label>
                <textarea
                  id="quote-notes"
                  className="textarea"
                  style={{ minHeight: 76 }}
                  value={estimateNotes}
                  maxLength={2000}
                  placeholder="Parts, labour hours, assumptions, validity…"
                  onChange={(event) => setEstimateNotes(event.target.value)}
                />
              </div>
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
