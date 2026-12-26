'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Pencil, Plus, RotateCcw, Send, Trash2 } from 'lucide-react'
import { deleteCampaign, saveCampaign, sendCampaignBatch, sendCampaignTest } from '@/app/admin/actions'
import { Drawer } from '@/components/admin/ui'
import { formatDate } from '@/lib/format'
import type { CampaignRow } from './types'

interface CampaignForm {
  id?: string
  subject: string
  preview: string
  body: string
}

const EMPTY_FORM: CampaignForm = { subject: '', preview: '', body: '' }

interface SendState {
  id: string
  total: number
  sent: number
  failed: number
  pending: number
}

function excerpt(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > 140 ? `${clean.slice(0, 140)}…` : clean
}

function previewMerge(text: string, name: string, brandName: string, phone: string) {
  const first = name.trim().split(/\s+/)[0] || 'there'
  return text
    .replace(/\{\{\s*name\s*\}\}/gi, first)
    .replace(/\{\{\s*brand\s*\}\}/gi, brandName)
    .replace(/\{\{\s*phone\s*\}\}/gi, phone)
}

export function CampaignsPanel({
  initial,
  emailReady,
  adminEmail,
  activeSubscribers,
  brandName,
  phone,
}: {
  initial: CampaignRow[]
  emailReady: boolean
  adminEmail: string
  activeSubscribers: number
  brandName: string
  phone: string
}) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<CampaignForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [testEmail, setTestEmail] = useState(adminEmail)
  const [testing, setTesting] = useState(false)
  const [testMessage, setTestMessage] = useState('')
  const [testError, setTestError] = useState('')
  const [sending, setSending] = useState<SendState | null>(null)
  const [sendError, setSendError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const preview = useMemo(
    () => ({
      subject: previewMerge(form.subject || 'Your subject line', adminEmail, brandName, phone),
      body: previewMerge(form.body, adminEmail, brandName, phone),
    }),
    [form.subject, form.body, adminEmail, brandName, phone],
  )

  function startCreate() {
    setForm(EMPTY_FORM)
    setErrors({})
    setFormError('')
    setTestMessage('')
    setTestError('')
    setOpen(true)
  }

  function startEdit(item: CampaignRow) {
    setForm({ id: item.id, subject: item.subject, preview: item.preview, body: item.body })
    setErrors({})
    setFormError('')
    setTestMessage('')
    setTestError('')
    setOpen(true)
  }

  function startDuplicate(item: CampaignRow) {
    setForm({ subject: item.subject, preview: item.preview, body: item.body })
    setErrors({})
    setFormError('')
    setTestMessage('')
    setTestError('')
    setOpen(true)
  }

  function insertTag(tag: string) {
    const node = bodyRef.current
    if (!node) {
      setForm((previous) => ({ ...previous, body: `${previous.body}${tag}` }))
      return
    }
    const start = node.selectionStart ?? form.body.length
    const end = node.selectionEnd ?? form.body.length
    const next = `${form.body.slice(0, start)}${tag}${form.body.slice(end)}`
    setForm((previous) => ({ ...previous, body: next }))
    window.requestAnimationFrame(() => {
      node.focus()
      const caret = start + tag.length
      node.setSelectionRange(caret, caret)
    })
  }

  async function persist(closeAfter: boolean): Promise<string | null> {
    if (saving) return form.id ?? null
    setSaving(true)
    setFormError('')
    const result = await saveCampaign(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return null
    }
    const id = result.data?.id ?? form.id
    if (id) setForm((previous) => ({ ...previous, id }))
    if (closeAfter) {
      setOpen(false)
      router.refresh()
    }
    return id ?? null
  }

  async function saveOnly() {
    const id = await persist(true)
    if (id) router.refresh()
  }

  async function saveAndTest() {
    if (testing || !emailReady) return
    setTestError('')
    setTestMessage('')
    const id = form.id ?? (await persist(false))
    if (!id) return
    setTesting(true)
    const result = await sendCampaignTest(id, testEmail)
    setTesting(false)
    if (!result.ok) {
      setTestError(result.error)
      return
    }
    setTestMessage(`Test sent to ${testEmail}. Check the inbox, then come back and send it for real.`)
  }

  async function send(id: string, retryFailed = false, total = 0) {
    setSendError('')
    setSending({ id, total, sent: 0, failed: 0, pending: total })
    let retry = retryFailed
    let stopped = false
    for (let round = 0; round < 400; round += 1) {
      const result = await sendCampaignBatch(id, { retryFailed: retry })
      retry = false
      if (!result.ok) {
        setSendError(result.error)
        stopped = true
        break
      }
      const data = result.data
      if (!data) break
      setSending({ id, total: data.total, sent: data.sent, failed: data.failed, pending: data.pending })
      setItems((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, status: data.status, total: data.total, sent: data.sent, failed: data.failed, pending: data.pending }
            : item,
        ),
      )
      if (data.status === 'sent' || data.pending === 0) break
    }
    setSending(null)
    if (!stopped) setSendError('')
    router.refresh()
  }

  function confirmSend(item: CampaignRow) {
    if (sending) return
    if (!emailReady) {
      setSendError('Email delivery is not set up yet. Add RESEND_API_KEY and EMAIL_FROM first.')
      return
    }
    const count = item.status === 'draft' ? activeSubscribers : item.pending
    if (count === 0) {
      setSendError('There are no active subscribers to send to yet.')
      return
    }
    if (
      !window.confirm(
        `Send “${item.subject}” to ${count} subscribed ${count === 1 ? 'person' : 'people'}? This cannot be undone.`,
      )
    ) {
      return
    }
    void send(item.id, false, item.total)
  }

  function confirmRetry(item: CampaignRow) {
    if (sending) return
    if (!window.confirm(`Retry the ${item.failed} failed ${item.failed === 1 ? 'delivery' : 'deliveries'} for “${item.subject}”?`)) {
      return
    }
    void send(item.id, true, item.total)
  }

  async function remove(item: CampaignRow) {
    if (deletingId) return
    if (!window.confirm(`Delete the campaign “${item.subject}”?`)) return
    setDeletingId(item.id)
    const result = await deleteCampaign(item.id)
    setDeletingId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    router.refresh()
  }

  return (
    <>
      {!emailReady ? (
        <div className="adm-banner adm-banner--note" role="note">
          <div>
            <strong>Email delivery is not connected yet.</strong>
            <p>
              You can write and save campaigns now. To send real emails, add the{' '}
              <code>RESEND_API_KEY</code> and <code>EMAIL_FROM</code> environment variables — sends
              start working the moment they exist.
            </p>
          </div>
        </div>
      ) : null}

      {sendError ? (
        <p className="adm-banner" role="alert">
          {sendError}
        </p>
      ) : null}

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} campaign{items.length === 1 ? '' : 's'} · {activeSubscribers} subscribed{' '}
          {activeSubscribers === 1 ? 'recipient' : 'recipients'} right now. Campaigns go to everyone who
          is subscribed at the moment you press send.
        </p>
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          New campaign
        </button>
      </div>

      {items.length === 0 ? (
        <div className="adm-empty">
          <strong>No campaigns yet</strong>
          <span>
            Write an update, choose a subject line and send it to your subscribers. Drafts stay here
            until you send them.
          </span>
        </div>
      ) : (
        <ul className="nl-campaigns">
          {items.map((item) => {
            const live = sending?.id === item.id
            const done = item.sent + item.failed
            const percent = item.total > 0 ? Math.round((done / item.total) * 100) : 0
            return (
              <li className="nl-campaign" key={item.id}>
                <div className="nl-campaign__main">
                  <div className="nl-campaign__top">
                    <h3 className="nl-campaign__subject">{item.subject}</h3>
                    <span
                      className={`pill ${
                        item.status === 'draft'
                          ? 'pill--closed'
                          : item.status === 'sending'
                            ? 'pill--confirmed'
                            : 'pill--completed'
                      }`}
                    >
                      {item.status === 'draft' ? 'draft' : item.status === 'sending' ? 'sending' : 'sent'}
                    </span>
                  </div>
                  {item.preview ? <p className="nl-campaign__preview">{item.preview}</p> : null}
                  <p className="nl-campaign__meta">
                    {item.status === 'draft'
                      ? `Draft · created ${formatDate(item.createdAt)}`
                      : item.status === 'sending'
                        ? `Sending · ${item.sent} of ${item.total} delivered`
                        : `Sent ${formatDate(item.sentAt ?? item.createdAt)} · ${item.sent} delivered${item.failed ? ` · ${item.failed} failed` : ''}`}
                    {item.createdBy ? ` · by ${item.createdBy}` : ''}
                  </p>
                  {item.status !== 'draft' && item.total > 0 ? (
                    <div className="nl-progress" aria-hidden="true">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  ) : null}
                  {live ? (
                    <p className="nl-campaign__live" role="status">
                      Sending batch… {item.sent} delivered{item.failed ? `, ${item.failed} failed` : ''}
                      {item.total ? ` of ${item.total}` : ''}.
                    </p>
                  ) : null}
                </div>
                <div className="nl-campaign__actions">
                  {item.status === 'draft' ? (
                    <>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(item)}>
                        <Pencil size={15} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => confirmSend(item)}
                        disabled={Boolean(sending) || !emailReady}
                      >
                        <Send size={15} aria-hidden="true" />
                        Send
                      </button>
                    </>
                  ) : null}
                  {item.status === 'sending' ? (
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      onClick={() => confirmSend(item)}
                      disabled={Boolean(sending) || !emailReady}
                    >
                      <Send size={15} aria-hidden="true" />
                      Resume sending
                    </button>
                  ) : null}
                  {item.status === 'sent' && item.failed > 0 ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => confirmRetry(item)}
                      disabled={Boolean(sending) || !emailReady}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      Retry {item.failed} failed
                    </button>
                  ) : null}
                  {item.status !== 'draft' ? (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => startDuplicate(item)}>
                      <Copy size={15} aria-hidden="true" />
                      Duplicate
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="adm-iconbtn adm-iconbtn--danger"
                    aria-label={`Delete campaign ${item.subject}`}
                    onClick={() => remove(item)}
                    disabled={live || deletingId === item.id || Boolean(sending)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        kicker={form.id ? 'Edit campaign' : 'New campaign'}
        title={form.id ? form.subject || 'Edit campaign' : 'Write a campaign'}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <div className="adm-drawer__foot-group">
              <button
                type="button"
                className="btn btn-accent btn-sm"
                aria-busy={saving}
                disabled={saving}
                onClick={saveOnly}
              >
                {saving ? 'Saving…' : form.id ? 'Save draft' : 'Create draft'}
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
            <label htmlFor="cmp-subject">Subject line</label>
            <input
              id="cmp-subject"
              className="input"
              value={form.subject}
              aria-invalid={Boolean(errors.subject)}
              onChange={(event) => setForm((previous) => ({ ...previous, subject: event.target.value }))}
              placeholder="e.g. Your car before the rains"
            />
            {errors.subject ? <p className="field-error">{errors.subject}</p> : null}
          </div>

          <div className="field">
            <label htmlFor="cmp-preview">Preview line</label>
            <input
              id="cmp-preview"
              className="input"
              value={form.preview}
              onChange={(event) => setForm((previous) => ({ ...previous, preview: event.target.value }))}
              placeholder="Short summary shown in the inbox next to the subject"
            />
            {errors.preview ? <p className="field-error">{errors.preview}</p> : null}
          </div>

          <div className="field">
            <label htmlFor="cmp-body">Message</label>
            <textarea
              ref={bodyRef}
              id="cmp-body"
              className="textarea"
              style={{ minHeight: 240 }}
              value={form.body}
              aria-invalid={Boolean(errors.body)}
              onChange={(event) => setForm((previous) => ({ ...previous, body: event.target.value }))}
              placeholder={'Hi {{name}},\n\nLeave a blank line between paragraphs. Tell owners what is worth booking this month…'}
            />
            {errors.body ? <p className="field-error">{errors.body}</p> : null}
            <div className="nl-tags">
              <span className="field-hint">Insert:</span>
              <button type="button" className="nl-tag" onClick={() => insertTag('{{name}}')}>
                {'{{name}}'}
              </button>
              <button type="button" className="nl-tag" onClick={() => insertTag('{{brand}}')}>
                {'{{brand}}'}
              </button>
              <button type="button" className="nl-tag" onClick={() => insertTag('{{phone}}')}>
                {'{{phone}}'}
              </button>
            </div>
            <p className="field-hint">
              Leave a blank line between paragraphs. Each email is signed with your brand, address,
              phone and a personal unsubscribe link automatically.
            </p>
          </div>

          <div className="nl-preview" aria-label="Email preview">
            <p className="nl-preview__label">Preview for {adminEmail}</p>
            <p className="nl-preview__subject">{preview.subject}</p>
            <div className="nl-preview__body">
              {preview.body
                ? preview.body.split(/\n{2,}/).map((block, index) => <p key={index}>{block}</p>)
                : <p className="muted">Your message will appear here.</p>}
            </div>
          </div>

          <div className="nl-test">
            <div className="field">
              <label htmlFor="cmp-test-email">Send a test to</label>
              <input
                id="cmp-test-email"
                className="input"
                type="email"
                value={testEmail}
                onChange={(event) => setTestEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={saveAndTest}
              aria-busy={testing}
              disabled={testing || saving || !emailReady || !form.body.trim() || !form.subject.trim()}
              title={emailReady ? undefined : 'Add RESEND_API_KEY and EMAIL_FROM to enable test sends'}
            >
              {testing ? 'Sending test…' : 'Send test'}
            </button>
          </div>
          {testError ? (
            <p className="form-alert" role="alert">
              {testError}
            </p>
          ) : null}
          {testMessage ? (
            <p className="form-note" role="status">
              {testMessage}
            </p>
          ) : null}
          {!emailReady ? (
            <p className="field-hint">
              Test sends need <code>RESEND_API_KEY</code> and <code>EMAIL_FROM</code>. Saving the draft
              works without them.
            </p>
          ) : null}
        </div>
      </Drawer>
    </>
  )
}
