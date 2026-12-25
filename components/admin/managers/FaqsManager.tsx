'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { deleteFaq, saveFaq } from '@/app/admin/actions'
import { AdminPageHead, Drawer } from '@/components/admin/ui'
import type { Faq } from '@/lib/types'

interface FaqForm {
  id?: string
  question: string
  answer: string
  active: boolean
  order: number
}

const EMPTY_FORM: FaqForm = { question: '', answer: '', active: true, order: 10 }

export function FaqsManager({ initial }: { initial: Faq[] }) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FaqForm>(EMPTY_FORM)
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
    return items.filter((item) => [item.question, item.answer].join(' ').toLowerCase().includes(term))
  }, [items, query])

  function update<K extends keyof FaqForm>(key: K, value: FaqForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function startCreate() {
    setForm({ ...EMPTY_FORM, order: (items[items.length - 1]?.order ?? 0) + 1 })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  function startEdit(item: Faq) {
    setForm({
      id: item.id,
      question: item.question,
      answer: item.answer,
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
    const result = await saveFaq(form)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  async function remove(item: Faq) {
    if (busyId) return
    if (!window.confirm('Delete this FAQ?')) return
    setBusyId(item.id)
    const result = await deleteFaq(item.id)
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
        title="FAQs"
        subtitle="Questions shown in the homepage accordion. Keep answers short, honest and specific."
      >
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          Add question
        </button>
      </AdminPageHead>

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} questions · {items.filter((item) => item.active !== false).length} visible
        </p>
        <div className="adm-search">
          <Search aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search questions…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search FAQs"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Answer</th>
              <th>Order</th>
              <th>Status</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <p className="adm-table__main" style={{ maxWidth: '34ch' }}>
                    {item.question}
                  </p>
                </td>
                <td>
                  <p className="adm-snippet">{item.answer}</p>
                </td>
                <td>{item.order}</td>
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
                      aria-label="Edit FAQ"
                      onClick={() => startEdit(item)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label="Delete FAQ"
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
            <strong>No questions found</strong>
            <span>Clear the search or add a question.</span>
          </div>
        ) : null}
      </div>

      <Drawer
        open={open}
        onClose={close}
        kicker={form.id ? 'Edit FAQ' : 'New FAQ'}
        title={form.id ? 'Edit question' : 'Add a question'}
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
                {saving ? 'Saving…' : form.id ? 'Save question' : 'Create question'}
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
            <label htmlFor="faq-q">Question</label>
            <input
              id="faq-q"
              className="input"
              value={form.question}
              aria-invalid={Boolean(errors.question)}
              onChange={(event) => update('question', event.target.value)}
            />
            {errors.question ? <p className="field-error">{errors.question}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="faq-a">Answer</label>
            <textarea
              id="faq-a"
              className="textarea"
              style={{ minHeight: 170 }}
              value={form.answer}
              aria-invalid={Boolean(errors.answer)}
              onChange={(event) => update('answer', event.target.value)}
            />
            {errors.answer ? <p className="field-error">{errors.answer}</p> : null}
          </div>
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="faq-order">Order</label>
              <input
                id="faq-order"
                className="input"
                type="number"
                min={0}
                max={999}
                value={form.order}
                onChange={(event) => update('order', Number(event.target.value) || 0)}
              />
            </div>
            <label className="adm-check" htmlFor="faq-active">
              <input
                id="faq-active"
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
