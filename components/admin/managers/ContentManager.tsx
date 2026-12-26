'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'
import { updateSettings } from '@/app/admin/actions'
import {
  AdminPageHead,
  ImageField,
  ParagraphsEditor,
  TextListEditor,
} from '@/components/admin/ui'
import type { SiteSettings } from '@/lib/types'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function setPath<T extends object>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split('.')
  const record = obj as Record<string, unknown>
  if (rest.length === 0) return { ...obj, [head]: value } as T
  return {
    ...obj,
    [head]: setPath((record[head] ?? {}) as object, rest.join('.'), value),
  } as T
}

function Section({
  number,
  title,
  hint,
  children,
}: {
  number: string
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section className="adm-section">
      <div className="adm-section__head">
        <span className="adm-section__num">{number}</span>
        <h2 className="adm-section__title">{title}</h2>
        {hint ? <span className="adm-section__hint">{hint}</span> : null}
      </div>
      {children}
    </section>
  )
}

export function ContentManager({ initial }: { initial: SiteSettings }) {
  const router = useRouter()
  const [settings, setSettings] = useState<SiteSettings>(initial)
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial))
  const [editorKey, setEditorKey] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState('')

  const serialized = useMemo(() => JSON.stringify(settings), [settings])
  const dirty = serialized !== baseline

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  function set(path: string, value: unknown) {
    setSettings((previous) => setPath(previous, path, value))
    setSavedAt('')
  }

  const err = (key: string) =>
    errors[key] ? (
      <p className="field-error" role="alert">
        {errors[key]}
      </p>
    ) : null

  async function save() {
    if (saving || !dirty) return
    setSaving(true)
    setFormError('')
    const result = await updateSettings(settings)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setErrors({})
    setBaseline(JSON.stringify(settings))
    setSavedAt(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
    router.refresh()
  }

  function resetChanges() {
    setSettings(JSON.parse(baseline) as SiteSettings)
    setErrors({})
    setFormError('')
    setEditorKey((value) => value + 1)
  }

  const updateRow = <K extends 'stats' | 'why' | 'steps'>(
    key: K,
    index: number,
    patch: Partial<SiteSettings[K][number]>,
  ) => {
    set(
      key,
      settings[key].map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    )
  }

  const removeRow = (key: 'stats' | 'why' | 'steps', index: number) => {
    set(
      key,
      settings[key].filter((_, rowIndex) => rowIndex !== index),
    )
  }

  return (
    <>
      <AdminPageHead
        title="Site content"
        subtitle="Everything the public website says about the workshop: brand, hero headlines, promises, contact details, booking rules and SEO. Changes go live as soon as you save."
      >
        {dirty ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetChanges} disabled={saving}>
            Discard changes
          </button>
        ) : null}
      </AdminPageHead>

      {formError ? (
        <p className="adm-banner" role="alert">
          {formError}
        </p>
      ) : null}

      <div style={{ display: 'grid', gap: 18, maxWidth: 1020 }} key={editorKey}>
        <Section number="01" title="Brand & logo" hint="Header, footer, install prompt and login screen">
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-brand">Brand name</label>
              <input
                id="set-brand"
                className="input"
                value={settings.brandName}
                onChange={(event) => set('brandName', event.target.value)}
              />
              {err('brandName')}
            </div>
            <div className="field">
              <label htmlFor="set-brandsub">Sub-line under the name</label>
              <input
                id="set-brandsub"
                className="input"
                value={settings.brandSub}
                onChange={(event) => set('brandSub', event.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="set-tagline">Tagline</label>
            <input
              id="set-tagline"
              className="input"
              value={settings.tagline}
              onChange={(event) => set('tagline', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-announce">Top bar announcement</label>
            <input
              id="set-announce"
              className="input"
              value={settings.announcement}
              onChange={(event) => set('announcement', event.target.value)}
            />
          </div>
          <ImageField
            label="Logo"
            variant="logo"
            value={settings.logo}
            onChange={(value) => set('logo', value)}
            folder="content"
            hint="Square SVG or PNG. Shown at 38–42px, so keep it bold and simple."
          />
        </Section>

        <Section number="02" title="Contact, hours & socials" hint="Used in the header, footer, contact page and floating buttons">
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-phone">Workshop phone</label>
              <input
                id="set-phone"
                className="input"
                value={settings.phone}
                onChange={(event) => set('phone', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-email">Email</label>
              <input
                id="set-email"
                className="input"
                value={settings.email}
                onChange={(event) => set('email', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-hours-short">Short hours (header)</label>
              <input
                id="set-hours-short"
                className="input"
                value={settings.hoursShort}
                onChange={(event) => set('hoursShort', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-map">Map search query</label>
              <input
                id="set-map"
                className="input"
                value={settings.mapQuery}
                onChange={(event) => set('mapQuery', event.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="set-address">Address</label>
            <input
              id="set-address"
              className="input"
              value={settings.address}
              onChange={(event) => set('address', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-hours">Opening hours</label>
            <textarea
              id="set-hours"
              className="textarea"
              style={{ minHeight: 96 }}
              value={settings.hours}
              onChange={(event) => set('hours', event.target.value)}
            />
            <p className="field-hint">One line per row, shown on the contact page and footer.</p>
          </div>
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-wa">WhatsApp number (international format)</label>
              <input
                id="set-wa"
                className="input"
                value={settings.whatsapp}
                onChange={(event) => set('whatsapp', event.target.value)}
                placeholder="14155550139"
              />
            </div>
            <div className="field">
              <label htmlFor="set-wamsg">WhatsApp pre-filled message</label>
              <input
                id="set-wamsg"
                className="input"
                value={settings.whatsappMessage}
                onChange={(event) => set('whatsappMessage', event.target.value)}
              />
            </div>
          </div>
          <div className="adm-grid2">
            {(
              [
                ['instagram', 'Instagram URL'],
                ['facebook', 'Facebook URL'],
                ['tiktok', 'TikTok URL'],
                ['x', 'X (Twitter) URL'],
                ['youtube', 'YouTube URL'],
              ] as const
            ).map(([key, label]) => (
              <div className="field" key={key}>
                <label htmlFor={`set-social-${key}`}>{label}</label>
                <input
                  id={`set-social-${key}`}
                  className="input"
                  value={settings.socials[key]}
                  onChange={(event) => set(`socials.${key}`, event.target.value)}
                />
              </div>
            ))}
          </div>
          <p className="field-hint">Leave a social link empty to hide that link on the site.</p>
        </Section>

        <Section number="03" title="Emergency & recovery" hint="Roadside band on the homepage and the /emergency page">
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-emphone">24/7 roadside phone</label>
              <input
                id="set-emphone"
                className="input"
                value={settings.emergencyPhone}
                onChange={(event) => set('emergencyPhone', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-emnote">Short reassurance line</label>
              <input
                id="set-emnote"
                className="input"
                value={settings.emergencyNote}
                onChange={(event) => set('emergencyNote', event.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="set-emintro">Emergency intro</label>
            <textarea
              id="set-emintro"
              className="textarea"
              style={{ minHeight: 86 }}
              value={settings.emergency.intro}
              onChange={(event) => set('emergency.intro', event.target.value)}
            />
          </div>
          <ImageField
            label="Emergency band background"
            value={settings.emergency.image}
            onChange={(value) => set('emergency.image', value)}
            folder="content"
            hint="Wide photo, dark tones work best behind white text."
          />
          <TextListEditor
            label="Roadside assistance types"
            hint="one per line — these fill the dropdown"
            value={settings.emergency.types}
            onChange={(value) => set('emergency.types', value)}
          />
        </Section>

        <Section number="04" title="Homepage hero" hint="The big two-tone headline, photo and floating details">
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-hero-thin">Thin outlined line</label>
              <input
                id="set-hero-thin"
                className="input"
                value={settings.hero.thinLine}
                onChange={(event) => set('hero.thinLine', event.target.value)}
                placeholder="EVERY MILE,"
              />
              {err('hero.thinLine')}
            </div>
            <div className="field">
              <label htmlFor="set-hero-thick">Thick solid line</label>
              <input
                id="set-hero-thick"
                className="input"
                value={settings.hero.thickLine}
                onChange={(event) => set('hero.thickLine', event.target.value)}
                placeholder="SHARPENED."
              />
              {err('hero.thickLine')}
            </div>
          </div>
          <div className="field">
            <label htmlFor="set-hero-lead">Lead paragraph</label>
            <textarea
              id="set-hero-lead"
              className="textarea"
              value={settings.hero.lead}
              onChange={(event) => set('hero.lead', event.target.value)}
            />
          </div>
          <div className="adm-grid2">
            <ImageField
              label="Hero image"
              value={settings.hero.image}
              onChange={(value) => set('hero.image', value)}
              folder="content"
              hint="Landscape, at least 1600px wide."
            />
            <ImageField
              label="Small overlaid detail image"
              value={settings.hero.detailImage}
              onChange={(value) => set('hero.detailImage', value)}
              folder="content"
              hint="Portrait 3:4. Leave empty to hide it."
            />
          </div>
          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="set-hero-badgetitle">Seal caption</label>
              <input
                id="set-hero-badgetitle"
                className="input"
                value={settings.hero.badgeTitle}
                onChange={(event) => set('hero.badgeTitle', event.target.value)}
                placeholder="Workshop"
              />
            </div>
            <div className="field">
              <label htmlFor="set-hero-badgetext">Seal top arc</label>
              <input
                id="set-hero-badgetext"
                className="input"
                value={settings.hero.badgeText}
                onChange={(event) => set('hero.badgeText', event.target.value)}
                placeholder="12-month warranty · Fixed quote"
              />
            </div>
            <div className="field">
              <label htmlFor="set-hero-rating">Rating value</label>
              <input
                id="set-hero-rating"
                className="input"
                value={settings.hero.ratingValue}
                onChange={(event) => set('hero.ratingValue', event.target.value)}
                placeholder="4.9"
              />
            </div>
            <div className="field">
              <label htmlFor="set-hero-ratingnote">Rating note</label>
              <input
                id="set-hero-ratingnote"
                className="input"
                value={settings.hero.ratingNote}
                onChange={(event) => set('hero.ratingNote', event.target.value)}
              />
            </div>
          </div>
        </Section>

        <Section number="05" title="Specialty strip & numbers" hint="The line of specialties under the hero and the stats band">
          <TextListEditor
            label="Specialty strip items"
            hint="one phrase per line"
            value={settings.marquee}
            onChange={(value) => set('marquee', value)}
          />
          <div className="adm-repeat">
            {settings.stats.map((stat, index) => (
              <div className="adm-repeat__row adm-repeat__row--stack" key={index}>
                <input
                  className="input"
                  value={stat.value}
                  aria-label={`Stat ${index + 1} value`}
                  placeholder="9,400+"
                  onChange={(event) => updateRow('stats', index, { value: event.target.value })}
                />
                <input
                  className="input"
                  value={stat.label}
                  aria-label={`Stat ${index + 1} label`}
                  placeholder="Vehicles through the bay"
                  onChange={(event) => updateRow('stats', index, { label: event.target.value })}
                />
                <button
                  type="button"
                  className="adm-iconbtn adm-iconbtn--danger"
                  aria-label={`Remove stat ${index + 1}`}
                  onClick={() => removeRow('stats', index)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-ghost btn-sm adm-add"
              onClick={() => set('stats', [...settings.stats, { value: '', label: '' }])}
            >
              <Plus size={14} aria-hidden="true" />
              Add stat
            </button>
          </div>
        </Section>

        <Section number="06" title="Promises & process" hint="“The standard we hold” list and the three-step section">
          <div className="adm-repeat">
            {settings.why.map((item, index) => (
              <div key={index} style={{ display: 'grid', gap: 6, paddingBottom: 12, borderBottom: '1px dashed var(--line)' }}>
                <div className="adm-repeat__row adm-repeat__row--stack">
                  <strong style={{ alignSelf: 'center', fontSize: '0.8rem' }}>
                    {String(index + 1).padStart(2, '0')}
                  </strong>
                  <input
                    className="input"
                    value={item.title}
                    aria-label={`Promise ${index + 1} title`}
                    placeholder="Promise title"
                    onChange={(event) => updateRow('why', index, { title: event.target.value })}
                  />
                  <button
                    type="button"
                    className="adm-iconbtn adm-iconbtn--danger"
                    aria-label={`Remove promise ${index + 1}`}
                    onClick={() => removeRow('why', index)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 70 }}
                  value={item.body}
                  aria-label={`Promise ${index + 1} body`}
                  placeholder="Why it matters to the owner"
                  onChange={(event) => updateRow('why', index, { body: event.target.value })}
                />
              </div>
            ))}
            <button
              type="button"
              className="btn btn-ghost btn-sm adm-add"
              onClick={() => set('why', [...settings.why, { title: '', body: '' }])}
            >
              <Plus size={14} aria-hidden="true" />
              Add promise
            </button>
          </div>

          <div className="adm-repeat">
            {settings.steps.map((item, index) => (
              <div key={index} style={{ display: 'grid', gap: 6, paddingBottom: 12, borderBottom: '1px dashed var(--line)' }}>
                <div className="adm-repeat__row adm-repeat__row--stack">
                  <strong style={{ alignSelf: 'center', fontSize: '0.8rem' }}>
                    Step {index + 1}
                  </strong>
                  <input
                    className="input"
                    value={item.title}
                    aria-label={`Step ${index + 1} title`}
                    placeholder="Step title"
                    onChange={(event) => updateRow('steps', index, { title: event.target.value })}
                  />
                  <button
                    type="button"
                    className="adm-iconbtn adm-iconbtn--danger"
                    aria-label={`Remove step ${index + 1}`}
                    onClick={() => removeRow('steps', index)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 70 }}
                  value={item.body}
                  aria-label={`Step ${index + 1} body`}
                  onChange={(event) => updateRow('steps', index, { body: event.target.value })}
                />
              </div>
            ))}
            <button
              type="button"
              className="btn btn-ghost btn-sm adm-add"
              onClick={() => set('steps', [...settings.steps, { title: '', body: '' }])}
            >
              <Plus size={14} aria-hidden="true" />
              Add step
            </button>
          </div>
        </Section>

        <Section number="07" title="About page" hint="Story, workshop photo and mission quote">
          <div className="field">
            <label htmlFor="set-about-title">Story heading</label>
            <input
              id="set-about-title"
              className="input"
              value={settings.about.title}
              onChange={(event) => set('about.title', event.target.value)}
            />
          </div>
          <ParagraphsEditor
            label="Story paragraphs"
            hint="blank line between paragraphs"
            value={settings.about.body}
            onChange={(value) => set('about.body', value)}
          />
          <ImageField
            label="About photo"
            value={settings.about.image}
            onChange={(value) => set('about.image', value)}
            folder="content"
          />
          <div className="field">
            <label htmlFor="set-about-mission">Mission quote</label>
            <textarea
              id="set-about-mission"
              className="textarea"
              value={settings.about.mission}
              onChange={(event) => set('about.mission', event.target.value)}
            />
          </div>
        </Section>

        <Section number="08" title="Closing call-to-action" hint="The yellow band above the footer">
          <div className="field">
            <label htmlFor="set-cta-title">Title</label>
            <input
              id="set-cta-title"
              className="input"
              value={settings.cta.title}
              onChange={(event) => set('cta.title', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-cta-body">Body</label>
            <textarea
              id="set-cta-body"
              className="textarea"
              style={{ minHeight: 80 }}
              value={settings.cta.body}
              onChange={(event) => set('cta.body', event.target.value)}
            />
          </div>
        </Section>

        <Section number="09" title="Booking rules" hint="Controls the live availability calendar and the booking form">
          <div className="field">
            <span className="field-label">Open days</span>
            <div className="adm-checks">
              {DAY_LABELS.map((label, day) => (
                <label className="adm-check" key={label}>
                  <input
                    type="checkbox"
                    checked={settings.booking.openDays.includes(day)}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? Array.from(new Set([...settings.booking.openDays, day])).sort((a, b) => a - b)
                        : settings.booking.openDays.filter((value) => value !== day)
                      set('booking.openDays', next)
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>
            {err('booking.openDays')}
          </div>
          <div className="adm-grid3">
            <div className="field">
              <label htmlFor="set-open">Opens</label>
              <input
                id="set-open"
                className="input"
                type="time"
                value={settings.booking.openTime}
                onChange={(event) => set('booking.openTime', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-close">Closes</label>
              <input
                id="set-close"
                className="input"
                type="time"
                value={settings.booking.closeTime}
                onChange={(event) => set('booking.closeTime', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-slot">Slot length (minutes)</label>
              <input
                id="set-slot"
                className="input"
                type="number"
                min={15}
                max={240}
                step={15}
                value={settings.booking.slotMinutes}
                onChange={(event) => set('booking.slotMinutes', Number(event.target.value) || 60)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-cap">Cars per slot</label>
              <input
                id="set-cap"
                className="input"
                type="number"
                min={1}
                max={20}
                value={settings.booking.capacity}
                onChange={(event) => set('booking.capacity', Number(event.target.value) || 1)}
              />
            </div>
            <div className="field">
              <label htmlFor="set-lead">Minimum notice (hours)</label>
              <input
                id="set-lead"
                className="input"
                type="number"
                min={0}
                max={168}
                value={settings.booking.leadHours}
                onChange={(event) => set('booking.leadHours', Number(event.target.value) || 0)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="set-booknote">Booking note</label>
            <input
              id="set-booknote"
              className="input"
              value={settings.booking.note}
              onChange={(event) => set('booking.note', event.target.value)}
            />
            {err('booking.openTime') || err('booking.closeTime') || err('booking.capacity')}
          </div>
          <div className="field">
            <label htmlFor="set-popular-title">Popular services heading</label>
            <input
              id="set-popular-title"
              className="input"
              value={settings.booking.popularTitle}
              onChange={(event) => set('booking.popularTitle', event.target.value)}
              placeholder="Popular with Lagos drivers"
            />
            <p className="field-hint">
              Shown above the services marked “Popular” in the booking form’s service picker.
            </p>
          </div>
          <div className="field">
            <label htmlFor="set-quote-intro">Quote page intro</label>
            <textarea
              id="set-quote-intro"
              className="textarea"
              value={settings.quote.intro}
              onChange={(event) => set('quote.intro', event.target.value)}
            />
          </div>
        </Section>

        <Section number="10" title="Search & social sharing" hint="Browser tab title, Google description and link previews">
          <div className="field">
            <label htmlFor="set-seo-title">SEO title</label>
            <input
              id="set-seo-title"
              className="input"
              value={settings.seo.title}
              onChange={(event) => set('seo.title', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-seo-desc">SEO description</label>
            <textarea
              id="set-seo-desc"
              className="textarea"
              value={settings.seo.description}
              onChange={(event) => set('seo.description', event.target.value)}
            />
          </div>
        </Section>
      </div>

      <div className="adm-savebar">
        <span className="adm-savebar__text">
          {dirty
            ? 'You have unsaved changes.'
            : savedAt
              ? `All changes saved at ${savedAt}.`
              : 'Everything on the website matches what is saved.'}
        </span>
        <div className="adm-savebar__group">
          {dirty ? (
            <button type="button" className="btn btn-on-ink btn-sm" onClick={resetChanges} disabled={saving}>
              Discard
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-accent btn-sm"
            aria-busy={saving}
            disabled={saving || !dirty}
            onClick={save}
          >
            {saving ? 'Saving…' : 'Save site content'}
          </button>
        </div>
      </div>
    </>
  )
}
