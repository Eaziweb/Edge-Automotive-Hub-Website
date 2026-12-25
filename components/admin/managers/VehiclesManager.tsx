'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { deleteVehicle, saveVehicle } from '@/app/admin/actions'
import { AdminPageHead, Drawer, ImageField } from '@/components/admin/ui'
import type { Vehicle } from '@/lib/types'

interface VehicleForm {
  id?: string
  make: string
  model: string
  bodyType: string
  yearFrom: number
  yearTo: number
  image: string
  note: string
  active: boolean
  order: number
}

const CURRENT_YEAR = new Date().getFullYear()

const EMPTY_FORM: VehicleForm = {
  make: '',
  model: '',
  bodyType: 'Sedan',
  yearFrom: CURRENT_YEAR - 8,
  yearTo: CURRENT_YEAR,
  image: '',
  note: '',
  active: true,
  order: 10,
}

const BODY_TYPES = ['Sedan', 'SUV', 'Pickup', 'Hatchback', 'Electric', 'Hybrid', 'Van', 'Coupe', 'Wagon']

export function VehiclesManager({ initial }: { initial: Vehicle[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<VehicleForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    setItems(initial)
  }, [initial])

  const close = useCallback(() => setOpen(false), [])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) =>
      [item.make, item.model, item.bodyType, item.note].join(' ').toLowerCase().includes(term),
    )
  }, [items, query])

  function update<K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function startCreate() {
    setForm({ ...EMPTY_FORM, order: (items[items.length - 1]?.order ?? 0) + 1 })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  function startEdit(item: Vehicle) {
    setForm({
      id: item.id,
      make: item.make,
      model: item.model,
      bodyType: item.bodyType,
      yearFrom: item.yearFrom,
      yearTo: item.yearTo,
      image: item.image ?? '',
      note: item.note ?? '',
      active: item.active !== false,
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
    const result = await saveVehicle(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  async function remove(item: Vehicle) {
    if (busyId) return
    if (!window.confirm(`Remove “${item.make} ${item.model}” from the vehicle list?`)) return
    setBusyId(item.id)
    const result = await deleteVehicle(item.id)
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
        title="Vehicles"
        subtitle="Cars shown in the “Cars we look after” rail and the booking form’s quick-pick buttons."
      >
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          Add vehicle
        </button>
      </AdminPageHead>

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} vehicles listed
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search make, model, body type…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search vehicles"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Body type</th>
              <th>Years</th>
              <th>Note</th>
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
                        {item.make} {item.model}
                      </p>
                      <p className="adm-table__sub">Order {item.order}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="tag">{item.bodyType}</span>
                </td>
                <td className="adm-nowrap">
                  {item.yearFrom === item.yearTo ? item.yearFrom : `${item.yearFrom}–${item.yearTo}`}
                </td>
                <td>
                  <p className="adm-snippet">{item.note || '—'}</p>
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
                      aria-label={`Edit ${item.make} ${item.model}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete ${item.make} ${item.model}`}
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
            <strong>No vehicles found</strong>
            <span>Clear the search or add a vehicle.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={open}
        onClose={close}
        kicker={form.id ? 'Edit vehicle' : 'New vehicle'}
        title={form.id ? `${form.make} ${form.model}`.trim() || 'Edit vehicle' : 'Add a vehicle'}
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
                {saving ? 'Saving…' : form.id ? 'Save vehicle' : 'Create vehicle'}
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

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="veh-make">Make</label>
              <input
                id="veh-make"
                className="input"
                value={form.make}
                aria-invalid={Boolean(errors.make)}
                onChange={(event) => update('make', event.target.value)}
                placeholder="e.g. Toyota"
              />
              {errors.make ? <p className="field-error">{errors.make}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="veh-model">Model</label>
              <input
                id="veh-model"
                className="input"
                value={form.model}
                aria-invalid={Boolean(errors.model)}
                onChange={(event) => update('model', event.target.value)}
                placeholder="e.g. Camry"
              />
              {errors.model ? <p className="field-error">{errors.model}</p> : null}
            </div>
          </div>

          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="veh-body">Body type</label>
              <input
                id="veh-body"
                className="input"
                list="veh-body-types"
                value={form.bodyType}
                aria-invalid={Boolean(errors.bodyType)}
                onChange={(event) => update('bodyType', event.target.value)}
              />
              <datalist id="veh-body-types">
                {BODY_TYPES.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>
              {errors.bodyType ? <p className="field-error">{errors.bodyType}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="veh-from">From year</label>
              <input
                id="veh-from"
                className="input"
                type="number"
                min={1950}
                max={2100}
                value={form.yearFrom}
                onChange={(event) => update('yearFrom', Number(event.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="veh-to">To year</label>
              <input
                id="veh-to"
                className="input"
                type="number"
                min={1950}
                max={2100}
                value={form.yearTo}
                onChange={(event) => update('yearTo', Number(event.target.value))}
              />
            </div>
          </div>
          {errors.yearFrom || errors.yearTo ? (
            <p className="field-error">{errors.yearFrom || errors.yearTo}</p>
          ) : null}

          <div className="field">
            <label htmlFor="veh-note">Short note</label>
            <textarea
              id="veh-note"
              className="textarea"
              style={{ minHeight: 76 }}
              maxLength={240}
              value={form.note}
              onChange={(event) => update('note', event.target.value)}
              placeholder="What you look after on this model."
            />
          </div>

          <ImageField
            label="Vehicle image"
            value={form.image}
            onChange={(value) => update('image', value)}
            folder="vehicles"
            hint="Landscape 3:2 works best."
          />

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="veh-order">Order</label>
              <input
                id="veh-order"
                className="input"
                type="number"
                min={0}
                max={999}
                value={form.order}
                onChange={(event) => update('order', Number(event.target.value) || 0)}
              />
            </div>
            <label className="adm-check" htmlFor="veh-active">
              <input
                id="veh-active"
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
