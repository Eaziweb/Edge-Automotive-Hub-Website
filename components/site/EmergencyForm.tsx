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
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [vehicle, setVehicle] = useState('')
  const [assistance, setAssistance] = useState('')
  const [description, setDescription] = useState('')
  const [geoBusy, setGeoBusy] = useState(false)
  const [geoStatus, setGeoStatus] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ code: string } | null>(null)

  function locate() {
    if (!('geolocation' in navigator)) {
      setGeoStatus('This browser cannot share location. Describe the nearest street or landmark instead.')
      return
    }
    setGeoBusy(true)
    setGeoStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLat = Number(position.coords.latitude.toFixed(6))
        const nextLng = Number(position.coords.longitude.toFixed(6))
        setLat(nextLat)
        setLng(nextLng)
        setGeoStatus(`Location pinned (${nextLat.toFixed(4)}, ${nextLng.toFixed(4)}). The dispatcher will see it.`)
        setLocation((current) =>
          current.trim() ? current : `Pinned at ${nextLat.toFixed(4)}, ${nextLng.toFixed(4)}`,
        )
        setErrors((previous) => ({ ...previous, location: '' }))
        setGeoBusy(false)
      },
      (error) => {
        setGeoStatus(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was declined. Describe where you are instead.'
            : 'We could not get your location. Describe where you are instead.',
        )
        setGeoBusy(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Enter your name.'
    if (!PHONE_PATTERN.test(phone.trim())) next.phone = 'Enter a phone number the dispatcher can call.'
    if (location.trim().length < 4) next.location = 'Tell us where you are — road, landmark or pinned location.'
    if (!assistance) next.assistance = 'Choose the kind of help you need.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          location,
          lat,
          lng,
          vehicle,
          assistance,
          description,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setErrors((data?.fields ?? {}) as Record<string, string>)
        setFormError(data?.error || `Could not send the request. Please call ${dispatcherPhone} now.`)
        return
      }
      setResult({ code: data.code })
    } catch {
      setFormError(`Network error. Please call the roadside line now: ${dispatcherPhone}.`)
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <div className="success-panel" role="status">
        <span className="success-panel__icon" aria-hidden="true">
          <Check size={26} />
        </span>
        <h2 className="success-panel__title">Help is being dispatched.</h2>
        <p className="success-panel__code">{result.code}</p>
        <p className="success-panel__text">
          Your request is with our dispatcher now. Keep your phone close — we will call to confirm
          your exact position. If you are on a live traffic lane or in immediate danger, contact
          emergency services first and stay clear of the road.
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
          <label htmlFor="em-name">Your name</label>
          <input
            id="em-name"
            className="input"
            value={name}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => setName(event.target.value)}
          />
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="em-phone">Phone number</label>
          <input
            id="em-phone"
            className="input"
            type="tel"
            value={phone}
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            onChange={(event) => setPhone(event.target.value)}
          />
          {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
        </div>

        <div className="field span-2">
          <label htmlFor="em-assistance">What has happened?</label>
          <select
            id="em-assistance"
            className="select"
            value={assistance}
            aria-invalid={Boolean(errors.assistance)}
            onChange={(event) => setAssistance(event.target.value)}
          >
            <option value="">Choose the closest match…</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.assistance ? <p className="field-error">{errors.assistance}</p> : null}
        </div>

        <div className="field span-2">
          <label htmlFor="em-location">Where are you?</label>
          <div className="geo-row">
            <input
              id="em-location"
              className="input"
              style={{ flex: '1 1 240px' }}
              value={location}
              placeholder="Road, exit, landmark — as precise as you can"
              aria-invalid={Boolean(errors.location)}
              aria-describedby="em-geo-status"
              onChange={(event) => setLocation(event.target.value)}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={locate} disabled={geoBusy}>
              <LocateFixed size={15} aria-hidden="true" />
              {geoBusy ? 'Locating…' : 'Use my location'}
            </button>
          </div>
          <p className="geo-status" id="em-geo-status" role="status">
            {geoStatus || 'Sharing coordinates speeds up dispatch — it is only used for this call-out.'}
          </p>
          {errors.location ? <p className="field-error">{errors.location}</p> : null}
        </div>

        <div className="field">
          <label htmlFor="em-vehicle">Vehicle (optional)</label>
          <input
            id="em-vehicle"
            className="input"
            value={vehicle}
            placeholder="e.g. 2018 Ford Ranger, white"
            onChange={(event) => setVehicle(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="em-notes">
            Anything else? <span className="field-hint">(optional)</span>
          </label>
          <input
            id="em-notes"
            className="input"
            value={description}
            placeholder="Passengers, trailer, hazards, pets…"
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
      </div>

      {formError ? (
        <p className="form-alert" role="alert" style={{ marginTop: 16 }}>
          {formError}
        </p>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 20 }}>
        <button type="submit" className="btn btn-accent btn-lg" aria-busy={submitting} disabled={submitting}>
          {submitting ? 'Sending request…' : 'Send emergency request'}
          {!submitting ? <ArrowUpRight size={17} aria-hidden="true" /> : null}
        </button>
        <p className="field-hint" style={{ maxWidth: '36ch' }}>
          Fastest option? Call{' '}
          <a href={dispatcherTel} style={{ fontWeight: 700, textDecoration: 'underline' }}>
            {dispatcherPhone}
          </a>
          . A real person answers 24/7.
        </p>
      </div>
    </form>
  )
}
