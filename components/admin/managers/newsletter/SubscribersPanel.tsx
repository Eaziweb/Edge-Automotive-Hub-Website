'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Download, Mail, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react'
import {
  bulkUpdateSubscribers,
  deleteSubscriber,
  importSubscribers,
  saveSubscriber,
  updateSubscriber,
} from '@/app/admin/actions'
import { Drawer } from '@/components/admin/ui'
import { formatDate } from '@/lib/format'
import type { SubscriberRow } from './types'

interface SubscriberForm {
  id?: string
  name: string
  email: string
  source: string
  active: boolean
}

const EMPTY_FORM: SubscriberForm = { name: '', email: '', source: 'manual', active: true }

function parseImportText(text: string) {
  const rows: { name: string; email: string }[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const cells = line
      .split(/[,;\t]/)
      .map((cell) => cell.trim().replace(/^"|"$/g, '').trim())
      .filter(Boolean)
    if (!cells.some((cell) => cell.includes('@'))) continue
    const emailIndex = cells.findIndex((cell) => cell.includes('@'))
    const email = cells[emailIndex]
    const name = cells.filter((_, index) => index !== emailIndex).join(' ').trim()
    rows.push({ name, email })
  }
  return rows
}

export function SubscribersPanel({ initial }: { initial: SubscriberRow[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState<SubscriberForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importSource, setImportSource] = useState('import')
  const [importBusy, setImportBusy] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [importError, setImportError] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  useEffect(() => {
    setSelected((previous) => {
      const ids = new Set(items.map((item) => item.id))
      const next = new Set(Array.from(previous).filter((id) => ids.has(id)))
      return next.size === previous.size ? previous : next
    })
  }, [items])

  const activeCount = items.filter((item) => item.active).length
  const inactiveCount = items.length - activeCount

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter === 'active' && !item.active) return false
      if (statusFilter === 'inactive' && item.active) return false
      if (!term) return true
      return [item.name, item.email, item.source].join(' ').toLowerCase().includes(term)
    })
  }, [items, query, statusFilter])

  const allVisibleSelected = visible.length > 0 && visible.every((item) => selected.has(item.id))

  function toggleSelected(id: string) {
    setSelected((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAllVisible() {
    setSelected((previous) => {
      const next = new Set(previous)
      if (allVisibleSelected) {
        for (const item of visible) next.delete(item.id)
      } else {
        for (const item of visible) next.add(item.id)
      }
      return next
    })
  }

  async function toggleActive(item: SubscriberRow) {
    if (busyId) return
    setBusyId(item.id)
    const result = await updateSubscriber(item.id, { active: !item.active })
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) =>
      previous.map((entry) => (entry.id === item.id ? { ...entry, active: !entry.active } : entry)),
    )
    router.refresh()
  }

  async function remove(item: SubscriberRow) {
    if (busyId) return
    if (!window.confirm(`Remove ${item.email} from the newsletter list?`)) return
    setBusyId(item.id)
    const result = await deleteSubscriber(item.id)
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    setSelected((previous) => {
      const next = new Set(previous)
      next.delete(item.id)
      return next
    })
    router.refresh()
  }

  async function runBulk(action: 'activate' | 'deactivate' | 'delete') {
    if (bulkBusy || selected.size === 0) return
    const ids = Array.from(selected)
    if (action === 'delete' && !window.confirm(`Delete ${ids.length} subscriber${ids.length === 1 ? '' : 's'}? This cannot be undone.`)) {
      return
    }
    setBulkBusy(true)
    const result = await bulkUpdateSubscribers(ids, action)
    setBulkBusy(false)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    if (action === 'delete') {
      setItems((previous) => previous.filter((entry) => !selected.has(entry.id)))
    } else {
      setItems((previous) =>
        previous.map((entry) =>
          selected.has(entry.id) ? { ...entry, active: action === 'activate' } : entry,
        ),
      )
    }
    setSelected(new Set())
    setNotice(`${result.data?.count ?? ids.length} subscriber${ids.length === 1 ? '' : 's'} updated.`)
    router.refresh()
  }

  function startCreate() {
    setForm(EMPTY_FORM)
    setErrors({})
    setFormError('')
    setEditOpen(true)
  }

  function startEdit(item: SubscriberRow) {
    setForm({ id: item.id, name: item.name, email: item.email, source: item.source, active: item.active })
    setErrors({})
    setFormError('')
    setEditOpen(true)
  }

  async function save() {
    if (saving) return
    setSaving(true)
    setFormError('')
    const result = await saveSubscriber(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setEditOpen(false)
    setNotice(form.id ? 'Subscriber updated.' : 'Subscriber added.')
    router.refresh()
  }

  async function submitImport() {
    if (importBusy) return
    setImportError('')
    setImportMessage('')
    const rows = parseImportText(importText)
    if (!rows.length) {
      setImportError('Paste at least one name and email, or choose a CSV file.')
      return
    }
    if (rows.length > 2000) {
      setImportError('Import up to 2000 people at a time.')
      return
    }
    setImportBusy(true)
    const result = await importSubscribers({ rows, source: importSource })
    setImportBusy(false)
    if (!result.ok) {
      setImportError(result.error)
      return
    }
    const data = result.data
    setImportMessage(
      `Added ${data?.added ?? 0} new subscriber${data?.added === 1 ? '' : 's'}. ${data?.skipped ?? 0} already on the list${data?.invalid ? `, ${data.invalid} skipped as invalid` : ''}.`,
    )
    setImportText('')
    router.refresh()
  }

  function exportCsv() {
    const source = selected.size > 0 ? items.filter((item) => selected.has(item.id)) : visible
    const rows = ['name,email,source,status,subscribed']
    for (const item of source) {
      rows.push(
        [item.name, item.email, item.source, item.active ? 'subscribed' : 'unsubscribed', item.createdAt.slice(0, 10)]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'edge-newsletter-subscribers.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="nl-stats">
        <div className="nl-stat">
          <span className="nl-stat__label">On the list</span>
          <strong className="nl-stat__value">{items.length}</strong>
          <span className="nl-stat__note">everyone ever subscribed</span>
        </div>
        <div className="nl-stat">
          <span className="nl-stat__label">Subscribed</span>
          <strong className="nl-stat__value">{activeCount}</strong>
          <span className="nl-stat__note">receive your campaigns</span>
        </div>
        <div className="nl-stat">
          <span className="nl-stat__label">Unsubscribed</span>
          <strong className="nl-stat__value">{inactiveCount}</strong>
          <span className="nl-stat__note">kept on file, never emailed</span>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="nl-filters">
          <div className="adm-search">
            <Search aria-hidden="true" />
            <input
              className="input"
              type="search"
              placeholder="Search name, email or source…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search subscribers"
            />
          </div>
          <select
            className="select nl-filter-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Subscribed</option>
            <option value="inactive">Unsubscribed</option>
          </select>
        </div>
        <div className="adm-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={!visible.length}>
            <Download size={15} aria-hidden="true" />
            Export CSV
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setImportOpen(true)}>
            <Upload size={15} aria-hidden="true" />
            Import
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
            <Plus size={15} aria-hidden="true" />
            Add subscriber
          </button>
        </div>
      </div>

      {notice ? (
        <p className="adm-banner adm-banner--note" role="status">
          {notice}
        </p>
      ) : null}

      {selected.size > 0 ? (
        <div className="nl-bulkbar" role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => runBulk('activate')} disabled={bulkBusy}>
            Resubscribe
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => runBulk('deactivate')} disabled={bulkBusy}>
            Unsubscribe
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => runBulk('delete')} disabled={bulkBusy}>
            Delete
          </button>
          <button type="button" className="link-arrow" onClick={() => setSelected(new Set())}>
            Clear
          </button>
        </div>
      ) : null}

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th className="nl-checkcol">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisible}
                  aria-label="Select all visible subscribers"
                />
              </th>
              <th>Subscriber</th>
              <th>Source</th>
              <th>Subscribed</th>
              <th>Status</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td className="nl-checkcol">
                  <input
                    type="checkbox"
                    checked={selected.has(item.id)}
                    onChange={() => toggleSelected(item.id)}
                    aria-label={`Select ${item.email}`}
                  />
                </td>
                <td>
                  <div className="adm-row">
                    <span className="adm-avatar" aria-hidden="true">
                      <Mail size={15} />
                    </span>
                    <div>
                      <p className="adm-table__main">{item.name || '—'}</p>
                      <p className="adm-table__sub">{item.email}</p>
                    </div>
                  </div>
                </td>
                <td>{item.source}</td>
                <td className="adm-nowrap">{formatDate(item.createdAt)}</td>
                <td>
                  <span className={`pill ${item.active ? 'pill--completed' : 'pill--closed'}`}>
                    {item.active ? 'subscribed' : 'unsubscribed'}
                  </span>
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Edit ${item.email}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleActive(item)}
                      disabled={busyId === item.id}
                    >
                      {item.active ? 'Unsubscribe' : 'Resubscribe'}
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete ${item.email}`}
                      onClick={() => remove(item)}
                      disabled={busyId === item.id}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <div className="adm-empty">
            <strong>{items.length === 0 ? 'No subscribers yet' : 'No subscribers match those filters'}</strong>
            <span>
              {items.length === 0
                ? 'Sign-ups from the homepage appear here automatically. You can also add people or import a CSV.'
                : 'Clear the search or change the status filter.'}
            </span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        kicker={form.id ? 'Edit subscriber' : 'New subscriber'}
        title={form.id ? form.email || 'Edit subscriber' : 'Add a subscriber'}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <div className="adm-drawer__foot-group">
              <button
                type="button"
                className="btn btn-accent btn-sm"
                aria-busy={saving}
                disabled={saving}
                onClick={save}
              >
                {saving ? 'Saving…' : form.id ? 'Save subscriber' : 'Add subscriber'}
              </button>
            </div>
          </>
        }
      >
        <div className="adm-form">
          {formError ? (
            <p className="form-alert" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="field">
            <label htmlFor="sub-name">Name</label>
            <input
              id="sub-name"
              className="input"
              value={form.name}
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
              placeholder="e.g. Adaeze Okafor"
            />
            {errors.name ? <p className="field-error">{errors.name}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="sub-email">Email</label>
            <input
              id="sub-email"
              className="input"
              type="email"
              value={form.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
              placeholder="name@example.com"
            />
            {errors.email ? <p className="field-error">{errors.email}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="sub-source">Source</label>
            <input
              id="sub-source"
              className="input"
              value={form.source}
              onChange={(event) => setForm((previous) => ({ ...previous, source: event.target.value }))}
              placeholder="homepage, manual, event…"
            />
            <p className="field-hint">Where this person came from. Shown in the list and included in the export.</p>
          </div>
          <label className="adm-check" htmlFor="sub-active">
            <input
              id="sub-active"
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm((previous) => ({ ...previous, active: event.target.checked }))}
            />
            Subscribed — receives newsletters
          </label>
        </div>
      </Drawer>

      <Drawer
        open={importOpen}
        onClose={() => setImportOpen(false)}
        kicker="Import"
        title="Import subscribers"
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setImportOpen(false)}>
              Close
            </button>
            <div className="adm-drawer__foot-group">
              <button
                type="button"
                className="btn btn-accent btn-sm"
                aria-busy={importBusy}
                disabled={importBusy || !importText.trim()}
                onClick={submitImport}
              >
                {importBusy ? 'Importing…' : 'Import list'}
              </button>
            </div>
          </>
        }
      >
        <div className="adm-form">
          {importError ? (
            <p className="form-alert" role="alert">
              {importError}
            </p>
          ) : null}
          {importMessage ? (
            <p className="form-note" role="status">
              {importMessage}
            </p>
          ) : null}
          <div className="field">
            <label htmlFor="import-source">Source label</label>
            <input
              id="import-source"
              className="input"
              value={importSource}
              onChange={(event) => setImportSource(event.target.value)}
              placeholder="import, event, workshop…"
            />
          </div>
          <div className="field">
            <label htmlFor="import-file">CSV file</label>
            <input
              ref={fileRef}
              id="import-file"
              className="input nl-file"
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                const text = await file.text().catch(() => '')
                setImportText(text.slice(0, 400000))
                event.currentTarget.value = ''
              }}
            />
            <p className="field-hint">Two columns — name and email — with or without a header row.</p>
          </div>
          <div className="field">
            <label htmlFor="import-text">Or paste the list</label>
            <textarea
              id="import-text"
              className="textarea"
              style={{ minHeight: 180 }}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder={'Adaeze Okafor, adaeze@example.com\nTunde Bakare, tunde@example.com'}
            />
            <p className="field-hint">
              One person per line. People already on the list are left exactly as they are.
            </p>
          </div>
        </div>
      </Drawer>
    </>
  )
}
