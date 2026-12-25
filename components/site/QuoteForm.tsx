'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowUpRight, Camera, Check, ImagePlus, X } from 'lucide-react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+()\-.\s0-9]{7,22}$/
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_PHOTOS = 4

export interface QuoteServiceOption {
  id: string
  title: string
}

export function QuoteForm({
  services,
  initialServiceId,
  whatsappHref,
  uploadsEnabled,
}: {
  services: QuoteServiceOption[]
  initialServiceId?: string
  whatsappHref: string
  uploadsEnabled: boolean
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [vehicle, setVehicle] = useState('')
  const [serviceId, setServiceId] = useState(initialServiceId ?? '')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadNote, setUploadNote] = useState(
    uploadsEnabled ? '' : 'Photo upload is not connected yet — send photos on WhatsApp after submitting, or paste them there now.',
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ code: string } | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0 || uploading) return
    setUploadNote('')
    const remaining = MAX_PHOTOS - photos.length
    if (remaining <= 0) {
      setUploadNote('You can attach up to four photos. Remove one to add another.')
      return
    }
    const list = Array.from(files).slice(0, remaining)
    if (files.length > remaining) {
      setUploadNote(`Up to ${MAX_PHOTOS} photos — the first ${remaining} were kept.`)
    }

    setUploading(true)
    for (const file of list) {
      if (!ACCEPTED.includes(file.type)) {
        setUploadNote('Only JPG, PNG, WebP or AVIF photos are accepted.')
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadNote('One photo was larger than 5MB and was skipped.')
        continue
      }
      const form = new FormData()
      form.append('photo', file)
      try {
        const response = await fetch('/api/quote-photos', { method: 'POST', body: form })
        const data = await response.json().catch(() => null)
        if (!response.ok || !data?.ok) {
          setUploadNote(
            data?.error || 'The photo could not be uploaded. You can still send the request without it.',
          )
          break
        }
        setPhotos((previous) => [...previous, data.url as string].slice(0, MAX_PHOTOS))
      } catch {
        setUploadNote('The photo could not be uploaded. Check your connection or send it on WhatsApp.')
        break
      }
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  function validate() {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Enter your full name.'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!PHONE_PATTERN.test(phone.trim())) next.phone = 'Enter a phone number we can reach you on.'
    if (vehicle.trim().length < 2) next.vehicle = 'Tell us the make, model and year.'
    if (description.trim().length < 10) next.description = 'Describe the problem in a sentence or two.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          vehicle,
          serviceId,
          description,
          photos,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setErrors((data?.fields ?? {}) as Record<string, string>)
        setFormError(data?.error || 'We could not send your request. Please call the workshop instead.')
        return
      }
      setResult({ code: data.code })
    } catch {
      setFormError('Network error. Check your connection and try again, or call the workshop.')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setResult(null)
    setName('')
    setEmail('')
    setPhone('')
    setVehicle('')
    setServiceId('')
    setDescription('')
    setPhotos([])
    setErrors({})
    setFormError('')
    setUploadNote('')
  }

  if (result) {
    return (
      <div className="success-panel" role="status">
        <span className="success-panel__icon" aria-hidden="true">
          <Check size={26} />
        </span>
        <h2 className="success-panel__title">Quote request sent.</h2>
        <p className="success-panel__code" aria-label="Your reference code">
          {result.code}
        </p>
        <p className="success-panel__text">
          A technician will review what you sent and come back with a fixed-price estimate, usually
          the same working day. Keep your reference code for any follow-up.
        </p>
        <div className="success-panel__actions">
          <a className="btn btn-accent" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Send photos on WhatsApp
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Send another request
          </button>
          <Link className="btn btn-ghost" href="/">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="quote-name">Full name</label>
          <input
            id="quote-name"
            className="input"
            value={name}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => setName(event.target.value)}
          />
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="quote-phone">Phone</label>
          <input
            id="quote-phone"
            className="input"
            type="tel"
            value={phone}
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            onChange={(event) => setPhone(event.target.value)}
          />
          {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="quote-email">Email</label>
          <input
            id="quote-email"
            className="input"
            type="email"
            value={email}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            onChange={(event) => setEmail(event.target.value)}
          />
          {errors.email ? <p className="field-error">{errors.email}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="quote-vehicle">Vehicle (make, model, year)</label>
          <input
            id="quote-vehicle"
            className="input"
            value={vehicle}
            autoComplete="off"
            placeholder="e.g. 2019 Honda CR-V"
            aria-invalid={Boolean(errors.vehicle)}
            onChange={(event) => setVehicle(event.target.value)}
          />
          {errors.vehicle ? <p className="field-error">{errors.vehicle}</p> : null}
        </div>
        <div className="field span-2">
          <label htmlFor="quote-service">What do you think it needs?</label>
          <select
            id="quote-service"
            className="select"
            value={serviceId}
            onChange={(event) => setServiceId(event.target.value)}
          >
            <option value="">Not sure — please advise</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="quote-description">Describe the problem</label>
          <textarea
            id="quote-description"
            className="textarea"
            value={description}
            maxLength={2000}
            placeholder="What is the car doing? When did it start? Any lights, noises or smells? Previous work?"
            aria-invalid={Boolean(errors.description)}
            onChange={(event) => setDescription(event.target.value)}
          />
          {errors.description ? <p className="field-error">{errors.description}</p> : null}
        </div>
        <div className="field span-2">
          <span className="field-label">Photos (optional, up to 4)</span>
          <div className="upload-grid">
            {photos.map((photo, index) => (
              <div className="upload-thumb" key={photo}>
                <Image src={photo} alt={`Attached photo ${index + 1}`} fill sizes="96px" />
                <button
                  type="button"
                  className="upload-thumb__remove"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => setPhotos((previous) => previous.filter((item) => item !== photo))}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS ? (
              <label className="upload-add">
                {uploading ? <Camera size={18} aria-hidden="true" /> : <ImagePlus size={18} aria-hidden="true" />}
                {uploading ? 'Uploading…' : 'Add photo'}
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED.join(',')}
                  multiple
                  className="sr-only"
                  disabled={uploading || !uploadsEnabled}
                  onChange={(event) => handleFiles(event.target.files)}
                />
              </label>
            ) : null}
          </div>
          {!uploadsEnabled ? (
            <p className="field-hint">
              Photo upload needs the Cloudinary keys in the environment. You can still submit the
              form and send photos on WhatsApp.
            </p>
          ) : null}
          {uploadNote ? (
            <p className="form-note" role="status">
              {uploadNote}
            </p>
          ) : null}
        </div>
      </div>

      {formError ? (
        <p className="form-alert" role="alert" style={{ marginTop: 16 }}>
          {formError}
        </p>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 20 }}>
        <button type="submit" className="btn btn-accent btn-lg" aria-busy={submitting} disabled={submitting}>
          {submitting ? 'Sending request…' : 'Send quote request'}
          {!submitting ? <ArrowUpRight size={17} aria-hidden="true" /> : null}
        </button>
        <p className="field-hint" style={{ maxWidth: '34ch' }}>
          No obligation. We only use your details to prepare this estimate.
        </p>
      </div>
    </form>
  )
}
