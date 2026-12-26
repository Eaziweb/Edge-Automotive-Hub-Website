'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { clearSampleReviews, deleteReview, saveReview } from '@/app/admin/actions'
import { AdminPageHead, Drawer } from '@/components/admin/ui'
import { Stars } from '@/components/site/Stars'
import { formatDate, initials } from '@/lib/format'
import type { Review } from '@/lib/types'

interface ReviewForm {
  id?: string
  name: string
  vehicle: string
  service: string
  rating: number
  quote: string
  date: string
  featured: boolean
  published: boolean
  order: number
}

const EMPTY_FORM: ReviewForm = {
  name: '',
  vehicle: '',
  service: '',
  rating: 5,
  quote: '',
  date: new Date().toISOString().slice(0, 10),
  featured: true,
  published: true,
  order: 10,
}

export function ReviewsManager({ initial }: { initial: Review[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<ReviewForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const samples = useMemo(() => items.filter((item) => item.seed === true), [items])
  const real = useMemo(() => items.filter((item) => item.seed !== true), [items])
  const editingSample = Boolean(form.id && samples.some((item) => item.id === form.id))

  const close = useCallback(() => setOpen(false), [])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) =>
      [item.name, item.vehicle, item.service, item.quote].join(' ').toLowerCase().includes(term),
    )
  }, [items, query])

  function update<K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function startCreate() {
    setForm({ ...EMPTY_FORM, order: (items[items.length - 1]?.order ?? 0) + 1 })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  function startEdit(item: Review) {
    setForm({
      id: item.id,
      name: item.name,
      vehicle: item.vehicle ?? '',
      service: item.service ?? '',
      rating: item.rating ?? 5,
      quote: item.quote,
      date: item.date ?? '',
      featured: Boolean(item.featured),
      published: item.published !== false,
      order: item.order ?? 10,
    })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  async function save() {
    if (saving) return
    setSaving(true)
    setFormError('')
    const result = await saveReview(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  async function remove(item: Review) {
    if (busyId) return
    if (!window.confirm(`Delete the review from ${item.name}?`)) return
    setBusyId(item.id)
    const result = await deleteReview(item.id)
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    router.refresh()
  }

  async function clearSamples() {
    if (clearing) return
    if (!window.confirm(`Remove all ${samples.length} sample testimonials? This cannot be undone.`)) return
    setClearing(true)
    const result = await clearSampleReviews()
    setClearing(false)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.seed !== true))
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Reviews"
        subtitle="Customer testimonials shown on the homepage — up to 6 at a time, featured first. The starter samples are placeholders: the moment you add or publish a real review, every sample is hidden."
      >
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          Add review
        </button>
      </AdminPageHead>

      {samples.length > 0 ? (
        <div className="adm-banner adm-banner--note" role="status">
          <div>
            <strong>
              {real.length > 0
                ? `Your real reviews are live — ${samples.length} sample testimonials are hidden.`
                : `${samples.length} sample testimonials are filling the homepage for now.`}
            </strong>
            <p>
              {real.length > 0
                ? 'Delete the samples when you are ready so the list only contains your customers.'
                : 'Add a real review and the samples step aside everywhere on the site. Editing a sample and saving also turns it into a real review.'}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={clearSamples}
            aria-busy={clearing}
            disabled={clearing}
          >
            {clearing ? 'Removing…' : 'Remove samples'}
          </button>
        </div>
      ) : null}

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {real.length} real · {samples.length} samples ·{' '}
          {items.filter((item) => item.published !== false).length} published
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search reviewer, service, text…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search reviews"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Reviewer</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Date</th>
              <th>Status</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="adm-row">
                    <span className="adm-avatar" aria-hidden="true">
                      {initials(item.name)}
                    </span>
                    <div>
                      <p className="adm-table__main">{item.name}</p>
                      <p className="adm-table__sub">
                        {item.vehicle || '—'}
                        {item.seed ? ' · Sample' : ''}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <Stars rating={item.rating} />
                  <p className="adm-table__sub">{item.service || '—'}</p>
                </td>
                <td>
                  <p className="adm-snippet">{item.quote}</p>
                </td>
                <td className="adm-nowrap">{formatDate(item.date)}</td>
                <td>
                  <span className={`pill ${item.published !== false ? 'pill--completed' : 'pill--closed'}`}>
                    {item.published !== false ? 'published' : 'hidden'}
                  </span>
                  {item.featured ? (
                    <p className="adm-table__sub" style={{ marginTop: 4 }}>
                      Featured
                    </p>
                  ) : null}
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Edit review by ${item.name}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete review by ${item.name}`}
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
            <strong>No reviews found</strong>
            <span>Clear the search or add the first review.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={open}
        onClose={close}
        kicker={form.id ? 'Edit review' : 'New review'}
        title={form.id ? form.name || 'Edit review' : 'Add a review'}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={close}>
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
                {saving ? 'Saving…' : form.id ? 'Save review' : 'Create review'}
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

          {editingSample ? (
            <p className="form-note">
              This is a starter sample. Saving your changes turns it into a real review and hides
              every other sample on the site.
            </p>
          ) : null}

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="rev-name">Reviewer name</label>
              <input
                id="rev-name"
                className="input"
                value={form.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => update('name', event.target.value)}
                placeholder="e.g. Maya R."
              />
              {errors.name ? <p className="field-error">{errors.name}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="rev-vehicle">Vehicle</label>
              <input
                id="rev-vehicle"
                className="input"
                value={form.vehicle}
                onChange={(event) => update('vehicle', event.target.value)}
                placeholder="e.g. Toyota Camry"
              />
            </div>
          </div>

          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="rev-service">Service</label>
              <input
                id="rev-service"
                className="input"
                value={form.service}
                onChange={(event) => update('service', event.target.value)}
                placeholder="e.g. Brakes & Suspension"
              />
            </div>
            <div className="field">
              <label htmlFor="rev-rating">Rating</label>
              <select
                id="rev-rating"
                className="select"
                value={form.rating}
                onChange={(event) => update('rating', Number(event.target.value))}
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} star{rating === 1 ? '' : 's'}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="rev-date">Date</label>
              <input
                id="rev-date"
                className="input"
                type="date"
                value={form.date}
                onChange={(event) => update('date', event.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="rev-quote">Review text</label>
            <textarea
              id="rev-quote"
              className="textarea"
              style={{ minHeight: 150 }}
              value={form.quote}
              maxLength={800}
              aria-invalid={Boolean(errors.quote)}
              onChange={(event) => update('quote', event.target.value)}
            />
            {errors.quote ? <p className="field-error">{errors.quote}</p> : null}
          </div>

          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="rev-order">Order</label>
              <input
                id="rev-order"
                className="input"
                type="number"
                min={0}
                max={999}
                value={form.order}
                onChange={(event) => update('order', Number(event.target.value) || 0)}
              />
            </div>
            <label className="adm-check" htmlFor="rev-featured">
              <input
                id="rev-featured"
                type="checkbox"
                checked={form.featured}
                onChange={(event) => update('featured', event.target.checked)}
              />
              Featured
            </label>
            <label className="adm-check" htmlFor="rev-published">
              <input
                id="rev-published"
                type="checkbox"
                checked={form.published}
                onChange={(event) => update('published', event.target.checked)}
              />
              Published
            </label>
          </div>
        </div>
      </Drawer>
    </>
  )
}
