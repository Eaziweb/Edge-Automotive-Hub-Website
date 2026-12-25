'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, MailOpen, Search, Trash2 } from 'lucide-react'
import { deleteMessage, updateMessage } from '@/app/admin/actions'
import { AdminPageHead, Drawer } from '@/components/admin/ui'
import { formatDateTime } from '@/lib/format'
import type { ContactMessage } from '@/lib/types'

export function MessagesManager({ initial }: { initial: ContactMessage[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const active = useMemo(() => items.find((item) => item.id === activeId) ?? null, [items, activeId])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) =>
      [item.name, item.email, item.subject, item.message].join(' ').toLowerCase().includes(term),
    )
  }, [items, query])

  const close = useCallback(() => setActiveId(null), [])

  function open(item: ContactMessage) {
    setActiveId(item.id)
    setError('')
    if (!item.read) {
      setItems((previous) =>
        previous.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)),
      )
      void updateMessage(item.id, { read: true }).then(() => router.refresh())
    }
  }

  async function toggleRead(item: ContactMessage) {
    if (saving) return
    setSaving(true)
    setError('')
    const nextRead = !item.read
    const result = await updateMessage(item.id, { read: nextRead })
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setItems((previous) =>
      previous.map((entry) => (entry.id === item.id ? { ...entry, read: nextRead } : entry)),
    )
    router.refresh()
  }

  async function remove(item: ContactMessage) {
    if (saving) return
    if (!window.confirm(`Delete the message from ${item.name}?`)) return
    setSaving(true)
    setError('')
    const result = await deleteMessage(item.id)
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    setActiveId(null)
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Messages"
        subtitle="Enquiries sent from the contact page. Opening a message marks it as read."
      />

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} messages · {items.filter((item) => !item.read).length} unread
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search name, subject, text…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search messages"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>From</th>
              <th>Subject &amp; message</th>
              <th>Received</th>
              <th>State</th>
              <th className="adm-table__right">Open</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <p className="adm-table__main">{item.name}</p>
                  <p className="adm-table__sub">
                    {item.email}
                    {item.phone ? ` · ${item.phone}` : ''}
                  </p>
                </td>
                <td>
                  <p className="adm-table__main">{item.subject}</p>
                  <p className="adm-snippet">{item.message}</p>
                </td>
                <td className="adm-nowrap">{formatDateTime(item.createdAt)}</td>
                <td>
                  <span className={`pill ${item.read ? 'pill--closed' : 'pill--new'}`}>
                    {item.read ? 'read' : 'unread'}
                  </span>
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Open message from ${item.name}`}
                      onClick={() => open(item)}
                    >
                      {item.read ? <MailOpen size={15} aria-hidden="true" /> : <Mail size={15} aria-hidden="true" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <div className="adm-empty">
            <strong>No messages</strong>
            <span>Contact form enquiries will appear here.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={close}
        kicker={active ? `Message · ${formatDateTime(active.createdAt)}` : 'Message'}
        title={active ? active.subject : 'Message'}
        footer={
          active ? (
            <>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => remove(active)}
                disabled={saving}
              >
                <Trash2 size={14} aria-hidden="true" />
                Delete
              </button>
              <div className="adm-drawer__foot-group">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => toggleRead(active)}
                  disabled={saving}
                >
                  {active.read ? 'Mark as unread' : 'Mark as read'}
                </button>
                <a className="btn btn-accent btn-sm" href={`mailto:${active.email}?subject=Re: ${encodeURIComponent(active.subject)}`}>
                  Reply by email
                </a>
              </div>
            </>
          ) : undefined
        }
      >
        {active ? (
          <>
            <dl className="adm-kv">
              <div className="adm-kv__row">
                <dt>Name</dt>
                <dd>{active.name}</dd>
              </div>
              <div className="adm-kv__row">
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${active.email}`}>{active.email}</a>
                </dd>
              </div>
              {active.phone ? (
                <div className="adm-kv__row">
                  <dt>Phone</dt>
                  <dd>{active.phone}</dd>
                </div>
              ) : null}
              <div className="adm-kv__row">
                <dt>Received</dt>
                <dd>{formatDateTime(active.createdAt)}</dd>
              </div>
            </dl>
            <div className="field">
              <span className="field-label">Message</span>
              <p className="adm-message-text">{active.message}</p>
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
