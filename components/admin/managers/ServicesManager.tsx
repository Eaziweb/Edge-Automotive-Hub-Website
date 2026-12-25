'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { deleteService, saveService } from '@/app/admin/actions'
import {
  AdminPageHead,
  Drawer,
  ImageField,
  ParagraphsEditor,
  TextListEditor,
} from '@/components/admin/ui'
import { ServiceIcon, SERVICE_ICON_OPTIONS } from '@/components/site/ServiceIcon'
import type { Service } from '@/lib/types'

interface ServiceForm {
  id?: string
  title: string
  category: string
  group: string
  icon: string
  summary: string
  description: string[]
  image: string
  startingPrice: string
  duration: string
  highlights: string[]
  suitableFor: string[]
  featured: boolean
  popular: boolean
  active: boolean
  order: number
}

const GROUPS = [
  { value: '', label: 'Auto (from icon and category)' },
  { value: 'Diagnostics', label: 'Diagnostics' },
  { value: 'Repairs', label: 'Repairs' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Emergency', label: 'Emergency (red styling)' },
]

const EMPTY_FORM: ServiceForm = {
  title: '',
  category: '',
  group: '',
  icon: 'diagnostics',
  summary: '',
  description: [''],
  image: '',
  startingPrice: 'On assessment',
  duration: '',
  highlights: [''],
  suitableFor: [''],
  featured: false,
  popular: false,
  active: true,
  order: 10,
}

export function ServicesManager({ initial }: { initial: Service[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM)
  const [formKey, setFormKey] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const close = useCallback(() => setOpen(false), [])

  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))).filter(Boolean),
    [items],
  )

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) =>
      [item.title, item.category, item.summary].join(' ').toLowerCase().includes(term),
    )
  }, [items, query])

  function update<K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function startCreate() {
    setForm({ ...EMPTY_FORM, order: (items[items.length - 1]?.order ?? 0) + 1 })
    setErrors({})
    setFormError('')
    setFormKey((value) => value + 1)
    setOpen(true)
  }

  function startEdit(item: Service) {
    setForm({
      id: item.id,
      title: item.title,
      category: item.category,
      group: item.group ?? '',
      icon: item.icon || 'diagnostics',
      summary: item.summary,
      description: item.description.length ? item.description : [''],
      image: item.image ?? '',
      startingPrice: item.startingPrice ?? 'On assessment',
      duration: item.duration ?? '',
      highlights: item.highlights.length ? item.highlights : [''],
      suitableFor: item.suitableFor.length ? item.suitableFor : [''],
      featured: Boolean(item.featured),
      popular: Boolean(item.popular),
      active: item.active !== false,
      order: item.order ?? 10,
    })
    setErrors({})
    setFormError('')
    setFormKey((value) => value + 1)
    setOpen(true)
  }

  async function save() {
    if (saving) return
    setSaving(true)
    setFormError('')
    const result = await saveService(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  async function remove(item: Service) {
    if (busyId) return
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return
    setBusyId(item.id)
    const result = await deleteService(item.id)
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id))
    router.refresh()
  }

  return (
    <>
      <AdminPageHead
        title="Services"
        subtitle="The catalogue behind the homepage index, the services page and the booking form. Prices are set in naira; leave the price blank (or “On assessment”) when the job needs to be seen first."
      >
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          Add service
        </button>
      </AdminPageHead>

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} services · {items.filter((item) => item.active !== false).length} live
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search services…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search services"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Price &amp; time</th>
              <th>Order</th>
              <th>Flags</th>
              <th>Status</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="adm-row">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        width={58}
                        height={42}
                        className="adm-thumb"
                        unoptimized={item.image.endsWith('.svg')}
                      />
                    ) : (
                      <span className="adm-thumb" aria-hidden="true" />
                    )}
                    <div>
                      <p className="adm-table__main">
                        {item.title} <ServiceIcon name={item.icon} size={14} />
                      </p>
                      <p className="adm-table__sub">
                        {item.category} · /services/{item.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <p className="adm-table__main">{item.startingPrice || 'On assessment'}</p>
                  <p className="adm-table__sub">{item.duration || '—'}</p>
                </td>
                <td>{item.order}</td>
                <td>
                  <div className="adm-checks">
                    {item.popular ? <span className="pill pill--new">Popular</span> : null}
                    {item.featured ? <span className="pill pill--new">Featured</span> : null}
                    {item.highlights.length ? (
                      <span className="pill pill--completed">{item.highlights.length} highlights</span>
                    ) : null}
                  </div>
                </td>
                <td>
                  <span className={`pill ${item.active !== false ? 'pill--completed' : 'pill--closed'}`}>
                    {item.active !== false ? 'live' : 'hidden'}
                  </span>
                </td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete ${item.title}`}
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
            <strong>No services found</strong>
            <span>Clear the search or add a new service.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={open}
        onClose={close}
        kicker={form.id ? 'Edit service' : 'New service'}
        title={form.id ? form.title || 'Edit service' : 'Add a service'}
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
                {saving ? 'Saving…' : form.id ? 'Save service' : 'Create service'}
              </button>
            </div>
          </>
        }
      >
        <div className="adm-form" key={formKey}>
          {formError ? (
            <p className="form-alert" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="svc-title">Title</label>
              <input
                id="svc-title"
                className="input"
                value={form.title}
                aria-invalid={Boolean(errors.title)}
                onChange={(event) => update('title', event.target.value)}
                placeholder="e.g. Brakes & Suspension"
              />
              {errors.title ? <p className="field-error">{errors.title}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="svc-category">Category</label>
              <input
                id="svc-category"
                className="input"
                list="svc-categories"
                value={form.category}
                aria-invalid={Boolean(errors.category)}
                onChange={(event) => update('category', event.target.value)}
              />
              <datalist id="svc-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
              {errors.category ? <p className="field-error">{errors.category}</p> : null}
            </div>
          </div>

          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="svc-group">Website category</label>
              <select
                id="svc-group"
                className="select"
                value={form.group}
                onChange={(event) => update('group', event.target.value)}
              >
                {GROUPS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="svc-icon">Icon</label>
              <select
                id="svc-icon"
                className="select"
                value={form.icon}
                onChange={(event) => update('icon', event.target.value)}
              >
                {SERVICE_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="svc-duration">Typical time</label>
              <input
                id="svc-duration"
                className="input"
                value={form.duration}
                onChange={(event) => update('duration', event.target.value)}
                placeholder="1–3 hrs"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="svc-price">Price in naira</label>
            <input
              id="svc-price"
              className="input"
              value={form.startingPrice}
              onChange={(event) => update('startingPrice', event.target.value)}
              placeholder="e.g. From ₦25,000 — leave blank for On assessment"
            />
            <p className="field-hint">
              Shown as a bold price pill on the website. Type “On assessment” (or leave it blank) when
              the price has to be confirmed after inspection.
            </p>
          </div>

          <div className="field">
            <label htmlFor="svc-summary">Short summary</label>
            <textarea
              id="svc-summary"
              className="textarea"
              style={{ minHeight: 84 }}
              value={form.summary}
              aria-invalid={Boolean(errors.summary)}
              onChange={(event) => update('summary', event.target.value)}
              placeholder="One or two lines shown in the service index and cards."
            />
            {errors.summary ? <p className="field-error">{errors.summary}</p> : null}
          </div>

          <ParagraphsEditor
            label="Long description"
            hint="separate paragraphs with a blank line"
            value={form.description}
            onChange={(value) => update('description', value)}
          />

          <TextListEditor
            label="What's included"
            hint="one item per line"
            value={form.highlights}
            onChange={(value) => update('highlights', value)}
            placeholder={'Full diagnostic scan\nPhoto report\nRoad test'}
          />

          <TextListEditor
            label="Suited to"
            hint="one tag per line"
            value={form.suitableFor}
            onChange={(value) => update('suitableFor', value)}
            placeholder={'All makes and models\nHybrid and EV'}
          />

          <ImageField
            label="Service image"
            value={form.image}
            onChange={(value) => update('image', value)}
            folder="services"
            hint="Landscape 4:3 works best. Uploads go to Cloudinary; the default catalogue uses /images/… files."
          />

          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="svc-order">Order</label>
              <input
                id="svc-order"
                className="input"
                type="number"
                min={0}
                max={999}
                value={form.order}
                onChange={(event) => update('order', Number(event.target.value) || 0)}
              />
            </div>
            <label className="adm-check" htmlFor="svc-featured">
              <input
                id="svc-featured"
                type="checkbox"
                checked={form.featured}
                onChange={(event) => update('featured', event.target.checked)}
              />
              Featured
            </label>
            <label className="adm-check" htmlFor="svc-popular">
              <input
                id="svc-popular"
                type="checkbox"
                checked={form.popular}
                onChange={(event) => update('popular', event.target.checked)}
              />
              Popular in booking form
            </label>
            <label className="adm-check" htmlFor="svc-active">
              <input
                id="svc-active"
                type="checkbox"
                checked={form.active}
                onChange={(event) => update('active', event.target.checked)}
              />
              Visible on the website
            </label>
          </div>
        </div>
      </Drawer>
    </>
  )
}
