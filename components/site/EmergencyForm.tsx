'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Check, LocateFixed, PhoneCall } from 'lucide-react'

const PHONE_PATTERN = /^[+()\-.\s0-9]{7,22}$/

export function EmergencyForm({
  types,
  dispatcherPhone,
  dispatcherTel,
  whatsappHref,
}: {
  types: string[]
  dispatcherPhone: string
  dispatcherTel: string
  whatsappHref: string
}) {
  const [form, setForm] = useState({
    name: '', phone: '', location: '', vehicle: '', assistance: '', description: '',
  })
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [geoBusy, setGeoBusy] = useState(false)
  const [geoStatus, setGeoStatus] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [code, setCode] = useState('')

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    'aria-invalid': Boolean(errors[key]),
    onChange: (e: { target: { value: string } }) => {
      const value = e.target.value
      setForm((f) => ({ ...f, [key]: value }))
    },
  })
  const fieldError = (key: string) =>
    errors[key] ? <p className="field-error">{errors[key]}</p> : null

  function locate(precise = true) {
    if (!window.isSecureContext || !navigator.geolocation) {
      setGeoStatus('Location only works on a secure (https) page. Please type where you are.')
      return
    }
    setGeoBusy(true)
    setGeoStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        const lat = Number(c.latitude.toFixed(6))
        const lng = Number(c.longitude.toFixed(6))
        const pin = `Pinned at ${lat}, ${lng}`
        setCoords({ lat, lng })
        // Never overwrite text the driver typed, but do refresh an old pin.
        setForm((f) => ({
          ...f,
          location: !f.location.trim() || f.location.startsWith('Pinned at') ? pin : f.location,
        }))
        setErrors((previous) => ({ ...previous, location: '' }))
        setGeoStatus(`Location pinned, accurate to about ${Math.round(c.accuracy)} m.`)
        setGeoBusy(false)
      },
      (error) => {
        // GPS often times out indoors, so retry with network location.
        if (precise && error.code !== error.PERMISSION_DENIED) return locate(false)
        setGeoStatus(
          error.code === error.PERMISSION_DENIED
            ? 'Location is blocked. Allow it in your browser’s site settings, or type where you are.'
            : 'We could not get your location. Turn on location/GPS and try again, or type where you are.',
        )
        setGeoBusy(false)
      },
      { enableHighAccuracy: precise, timeout: precise ? 10000 : 20000, maximumAge: 60000 },
    )
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = 'Enter your name.'
    if (!PHONE_PATTERN.test(form.phone.trim())) next.phone = 'Enter a phone number the dispatcher can call.'
    if (form.location.trim().length < 4) next.location = 'Tell us where you are — road, landmark or pinned location.'
    if (!form.assistance) next.assistance = 'Choose the kind of help you need.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lat: coords?.lat ?? null, lng: coords?.lng ?? null }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setErrors((data?.fields ?? {}) as Record<string, string>)
        setFormError(data?.error || `Could not send the request. Please call ${dispatcherPhone} now.`)
        return
      }
      setCode(data.code)
    } catch {
      setFormError(`Network error. Please call the roadside line now: ${dispatcherPhone}.`)
    } finally {
      setSubmitting(false)
    }
  }

  if (code) {
    return (
      <div className="success-panel" role="status">
        <span className="success-panel__icon" aria-hidden="true"><Check size={26} /></span>
        <h2 className="success-panel__title">Request received.</h2>
        <p className="success-panel__code">{code}</p>
        <p className="success-panel__text">
          Keep your phone close — we will call to confirm your position. If you are on a live
          traffic lane or in immediate danger, contact emergency services first and stay clear of
          the road.
        </p>
        <div className="success-panel__actions">
          <a className="btn btn-accent btn-lg" href={dispatcherTel}>
            <PhoneCall size={17} aria-hidden="true" />
            Call {dispatcherPhone}
          </a>
          <a className="btn btn-ghost" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp the dispatcher
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link className="btn btn-ghost" href="/">Back to home</Link>
        </div>
      </div>
    )
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="em-name">Your name</label>
          <input id="em-name" className="input" autoComplete="name" {...bind('name')} />
          {fieldError('name')}
        </div>
        <div className="field">
          <label htmlFor="em-phone">Phone number</label>
          <input id="em-phone" className="input" type="tel" autoComplete="tel" {...bind('phone')} />
          {fieldError('phone')}
        </div>
        <div className="field span-2">
          <label htmlFor="em-assistance">What has happened?</label>
          <select id="em-assistance" className="select" {...bind('assistance')}>
            <option value="">Choose the closest match…</option>
            {types.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {fieldError('assistance')}
        </div>
        <div className="field span-2">
          <label htmlFor="em-location">Where are you?</label>
          <div className="geo-row">
            <input
              id="em-location"
              className="input"
              style={{ flex: '1 1 240px' }}
              placeholder="Road, exit, landmark — as precise as you can"
              aria-describedby="em-geo-status"
              {...bind('location')}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => locate()} disabled={geoBusy}>
              <LocateFixed size={15} aria-hidden="true" />
              {geoBusy ? 'Locating…' : 'Use my location'}
            </button>
          </div>
          <p className="geo-status" id="em-geo-status" role="status">
            {geoStatus || 'Sharing coordinates speeds up dispatch — it is only used for this call-out.'}
          </p>
          {coords ? (
            <a className="link-arrow" href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`} target="_blank" rel="noopener noreferrer">
              Check the pin on a map
            </a>
          ) : null}
          {fieldError('location')}
        </div>
        <div className="field">
          <label htmlFor="em-vehicle">Vehicle (optional)</label>
          <input id="em-vehicle" className="input" placeholder="e.g. 2018 Ford Ranger, white" {...bind('vehicle')} />
        </div>
        <div className="field">
          <label htmlFor="em-notes">Anything else? <span className="field-hint">(optional)</span></label>
          <input id="em-notes" className="input" placeholder="Passengers, trailer, hazards, pets…" {...bind('description')} />
        </div>
      </div>

      {formError ? (
        <p className="form-alert" role="alert" style={{ marginTop: 16 }}>{formError}</p>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 20 }}>
        <button type="submit" className="btn btn-accent btn-lg" aria-busy={submitting} disabled={submitting}>
          {submitting ? 'Sending request…' : 'Send emergency request'}
        </button>
        <p className="field-hint" style={{ maxWidth: '36ch' }}>
          Fastest option? Call{' '}
          <a href={dispatcherTel} style={{ fontWeight: 700, textDecoration: 'underline' }}>{dispatcherPhone}</a>
          . A real person answers 24/7.
        </p>
      </div>
    </form>
  )
}
