'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Save } from 'lucide-react'
import { updateNewsletterSection } from '@/app/admin/actions'
import type { NewsletterSettings } from '@/lib/types'

export function SectionPanel({ initial }: { initial: NewsletterSettings }) {
  const router = useRouter()
  const [form, setForm] = useState<NewsletterSettings>(initial)
  const [perksText, setPerksText] = useState(initial.perks.join('\n'))
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState('')

  useEffect(() => {
    setForm(initial)
    setPerksText(initial.perks.join('\n'))
    setBaseline(JSON.stringify(initial))
  }, [initial])

  const draft = useMemo<NewsletterSettings>(
    () => ({
      ...form,
      perks: perksText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    }),
    [form, perksText],
  )
  const dirty = JSON.stringify(draft) !== baseline

  function update<K extends keyof NewsletterSettings>(key: K, value: NewsletterSettings[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSavedAt('')
  }

  async function save() {
    if (saving || !dirty) return
    setSaving(true)
    setFormError('')
    const result = await updateNewsletterSection(draft)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setErrors({})
    setBaseline(JSON.stringify(draft))
    setSavedAt(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
    router.refresh()
  }

  return (
    <div className="nl-section-grid">
      <div className="adm-form">
        {formError ? (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="adm-grid2">
          <div className="field">
            <label htmlFor="nl-eyebrow">Eyebrow</label>
            <input
              id="nl-eyebrow"
              className="input"
              value={form.eyebrow}
              onChange={(event) => update('eyebrow', event.target.value)}
              placeholder="The Edge owner’s list"
            />
          </div>
          <div className="field">
            <label htmlFor="nl-success">Success heading</label>
            <input
              id="nl-success"
              className="input"
              value={form.successTitle}
              onChange={(event) => update('successTitle', event.target.value)}
              placeholder="You’re in."
            />
          </div>
        </div>

        <div className="adm-grid2">
          <div className="field">
            <label htmlFor="nl-title-lead">Heading — first line</label>
            <input
              id="nl-title-lead"
              className="input"
              value={form.titleLead}
              aria-invalid={Boolean(errors.titleLead)}
              onChange={(event) => update('titleLead', event.target.value)}
            />
            {errors.titleLead ? <p className="field-error">{errors.titleLead}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="nl-title-tail">Heading — second line</label>
            <input
              id="nl-title-tail"
              className="input"
              value={form.titleTail}
              aria-invalid={Boolean(errors.titleTail)}
              onChange={(event) => update('titleTail', event.target.value)}
            />
            {errors.titleTail ? <p className="field-error">{errors.titleTail}</p> : null}
          </div>
        </div>

        <div className="field">
          <label htmlFor="nl-lead">Introduction</label>
          <textarea
            id="nl-lead"
            className="textarea"
            value={form.lead}
            aria-invalid={Boolean(errors.lead)}
            onChange={(event) => update('lead', event.target.value)}
          />
          {errors.lead ? <p className="field-error">{errors.lead}</p> : null}
        </div>

        <div className="field">
          <label htmlFor="nl-perks">What subscribers get — one benefit per line</label>
          <textarea
            id="nl-perks"
            className="textarea"
            value={perksText}
            aria-invalid={Boolean(errors.perks)}
            onChange={(event) => {
              setPerksText(event.target.value)
              setSavedAt('')
            }}
            placeholder={'Vehicle maintenance tips\nSpecial discounts and promotions'}
          />
          {errors.perks ? <p className="field-error">{errors.perks}</p> : null}
        </div>

        <div className="field">
          <label htmlFor="nl-fine">Small print</label>
          <input
            id="nl-fine"
            className="input"
            value={form.finePrint}
            onChange={(event) => update('finePrint', event.target.value)}
            placeholder="No spam. Unsubscribe at any time."
          />
        </div>

        <div className="adm-toolbar">
          <p className="field-hint" role="status">
            {savedAt ? `Saved at ${savedAt} — live on the homepage.` : dirty ? 'Unsaved changes.' : 'Everything here is live on the homepage.'}
          </p>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            aria-busy={saving}
            disabled={saving || !dirty}
            onClick={save}
          >
            <Save size={15} aria-hidden="true" />
            {saving ? 'Saving…' : 'Save section'}
          </button>
        </div>
      </div>

      <aside className="nl-sec-preview" aria-label="Live preview of the newsletter section">
        <p className="nl-sec-preview__label">On the homepage</p>
        {draft.eyebrow ? <p className="eyebrow">{draft.eyebrow}</p> : null}
        <p className="nl-sec-preview__title">
          <span>{draft.titleLead || 'First line'}</span>
          <span>{draft.titleTail || 'Second line'}</span>
        </p>
        <p className="nl-sec-preview__lead">{draft.lead || 'Introduction text is shown here.'}</p>
        <ul className="nl-sec-preview__perks">
          {draft.perks.map((perk) => (
            <li key={perk}>
              <Check size={14} aria-hidden="true" />
              {perk}
            </li>
          ))}
        </ul>
        <p className="nl-sec-preview__fine">{draft.finePrint || 'Small print goes here.'}</p>
      </aside>
    </div>
  )
}
