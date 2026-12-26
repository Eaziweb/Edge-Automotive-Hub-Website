'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Pencil, Search } from 'lucide-react'
import { updateQuote } from '@/app/admin/actions'
import { AdminPageHead, Drawer, StatusPill } from '@/components/admin/ui'
import { formatDateTime } from '@/lib/format'
import type { Quote, QuoteStatus } from '@/lib/types'

const STATUSES: [QuoteStatus, string, string][] = [
  ['new', 'New', 'needs review'],
  ['reviewing', 'Reviewing', 'checking details'],
  ['quoted', 'Quoted', 'estimate sent'],
  ['accepted', 'Accepted', 'customer approved'],
  ['declined', 'Declined', 'customer went elsewhere'],
  ['closed', 'Closed', 'no action needed'],
]
const TABS = [['all', 'All'], ...STATUSES.map(([key, label]) => [key, label])]

export function QuotesManager({ initial }: { initial: Quote[] }) {
  const router = useRouter()
  // The open quote lives in the URL, so Back closes the drawer instead of leaving the page.
  const activeId = useSearchParams().get('quote')
  const pushed = useRef(false)
  const [items, setItems] = useState(initial)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<QuoteStatus>('new')
  const [estimate, setEstimate] = useState('')
  const [estimateNotes, setEstimateNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => setItems(initial), [initial])

  const active = items.find((item) => item.id === activeId) ?? null
  const photos = active?.photos ?? []

  useEffect(() => {
    if (!active) {
      pushed.current = false
      return
    }
    setStatus(active.status)
    setEstimate(active.estimate ?? '')
    setEstimateNotes(active.estimateNotes ?? '')
    setError('')
    setSaved(false)
    // Reset the form only when a different quote opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id])

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length }
    for (const item of items) map[item.status] = (map[item.status] ?? 0) + 1
    return map
  }, [items])

  const term = query.trim().toLowerCase()
  const visible = items.filter(
    (item) =>
      (tab === 'all' || item.status === tab) &&
      [item.code, item.name, item.email, item.phone, item.vehicle, item.serviceTitle]
        .join(' ')
        .toLowerCase()
        .includes(term),
  )

  function open(id: string) {
    pushed.current = true
    window.history.pushState(null, '', `?quote=${encodeURIComponent(id)}`)
  }

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false
      window.history.back()
    } else {
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  async function save() {
    if (!active || saving) return
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const result = await updateQuote(active.id, { status, estimate, estimateNotes })
      if (!result?.ok) {
        setError(result?.error ?? 'Could not save. Please sign in again.')
        return
      }
      setItems((previous) =>
        previous.map((item) =>
          item.id === active.id
            ? { ...item, status, estimate, estimateNotes, updatedAt: new Date().toISOString() }
            : item,
        ),
      )
      const changed =
        status !== active.status ||
        estimate !== (active.estimate ?? '') ||
        estimateNotes !== (active.estimateNotes ?? '')
      if (changed && (status === 'quoted' || status === 'declined')) {
        const mail = await fetch('/api/admin/quote-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: active.id }),
        }).then((r) => r.json())
        if (!mail.ok || !mail.emailed) setError('Saved, but the customer email was not sent.')
      }
      setSaved(true)
      router.refresh()
    } catch {
      setError('Could not save. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  async function removePhoto(photo: string) {
    if (!active || !window.confirm('Delete this photo permanently?')) return
    const id = active.id
    const result = await fetch('/api/admin/quote-photo', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, photo }),
    }).then((r) => r.json()).catch(() => null)
    if (!result?.ok) return setError(result?.error ?? 'Could not delete the photo.')
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, photos: item.photos.filter((p) => p !== photo) } : item,
      ),
    )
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
          {TABS.map(([key, label]) => (
            <button key={key} type="button" className="adm-tab" aria-pressed={tab === key} onClick={() => setTab(key)}>
              {label}
              <span>{counts[key] ?? 0}</span>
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
            onChange={(e) => setQuery(e.target.value)}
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
                  <p className="adm-table__sub">{item.phone} · {item.email}</p>
                </td>
                <td>
                  <p className="adm-table__main">{item.vehicle}</p>
                  <p className="adm-table__sub">{item.serviceTitle}</p>
                </td>
                <td>
                  <p className="adm-table__main">{item.estimate || '—'}</p>
                  {item.photos?.length ? (
                    <p className="adm-table__sub">
                      {item.photos.length} photo{item.photos.length === 1 ? '' : 's'}
                    </p>
                  ) : null}
                </td>
                <td><StatusPill status={item.status} /></td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button type="button" className="adm-iconbtn" aria-label={`Open quote ${item.code}`} onClick={() => open(item.id)}>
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
            <button type="button" className="btn btn-ghost btn-sm" onClick={close}>Close</button>
            <div className="adm-drawer__foot-group">
              {saved ? <span className="adm-saved" role="status">Saved</span> : null}
              <button type="button" className="btn btn-accent btn-sm" aria-busy={saving} disabled={saving} onClick={save}>
                {saving ? 'Saving…' : 'Save quote'}
              </button>
            </div>
          </>
        }
      >
        {active ? (
          <>
            <dl className="adm-kv">
              {[
                ['Reference', active.code],
                ['Customer', active.name],
                ['Phone', <a key="p" href={`tel:${active.phone.replace(/[^0-9+]/g, '')}`}>{active.phone}</a>],
                ['Email', <a key="e" href={`mailto:${active.email}`}>{active.email}</a>],
                ['Vehicle', active.vehicle],
                ['Service', active.serviceTitle],
                ['Received', formatDateTime(active.createdAt)],
              ].map(([label, value]) => (
                <div className="adm-kv__row" key={String(label)}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <div className="field">
              <span className="field-label">Customer description</span>
              <p className="adm-message-text">{active.description}</p>
            </div>

            {photos.length > 0 ? (
              <div className="field">
                <span className="field-label">Photos (tap to open full size)</span>
                <div className="adm-photo-grid">
                  {photos.map((photo, index) => (
                    <div key={`${photo}-${index}`}>
                    <a href={photo} target="_blank" rel="noopener noreferrer">
                      {/* Plain img: no optimizer host or cookie problems */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo} alt={`Customer photo ${index + 1}`} />
                    </a>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removePhoto(photo)}>
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="quote-status">Status</label>
              <select id="quote-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as QuoteStatus)}>
                {STATUSES.map(([key, label, hint]) => (
                  <option key={key} value={key}>{label} — {hint}</option>
                ))}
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
                  placeholder="e.g. ₦85,000 incl. parts & labour"
                  onChange={(e) => setEstimate(e.target.value)}
                />
                <p className="field-hint">Shown on the quote record for your team.</p>
              </div>
              <div className="field">
                <label htmlFor="quote-notes">Estimate notes</label>
                <textarea
                  id="quote-notes"
                  className="textarea"
                  value={estimateNotes}
                  maxLength={2000}
                  placeholder="Parts, labour hours, assumptions, validity…"
                  onChange={(e) => setEstimateNotes(e.target.value)}
                />
              </div>
            </div>

            {error ? <p className="form-alert" role="alert">{error}</p> : null}
          </>
        ) : null}
      </Drawer>
    </>
  )
}
