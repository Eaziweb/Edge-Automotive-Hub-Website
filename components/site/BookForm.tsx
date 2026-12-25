'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check } from 'lucide-react'
import { nextOpenDates, parseDateStr, todayStr } from '@/lib/slots'
import { formatBookingDate, formatTimeLabel } from '@/lib/format'
import type { BookingSettings } from '@/lib/types'

export interface BookingServiceOption {
  id: string
  slug: string
  title: string
  startingPrice: string
  duration: string
}

export interface BookingVehicleOption {
  id: string
  make: string
  model: string
  yearFrom: number
  yearTo: number
  bodyType: string
}

interface AvailabilityResponse {
  ok: boolean
  date: string
  open: boolean
  slots: { time: string; available: boolean }[]
}

async function fetchAvailability(url: string): Promise<AvailabilityResponse> {
  const response = await fetch(url)
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || 'Could not load the available times.')
  }
  return data as AvailabilityResponse
}

interface BookResult {
  code: string
  serviceTitle: string
  date: string
  time: string
  vehicle: string
}

const STEP_LABELS = ['Service & vehicle', 'Date & time', 'Your details']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+()\-.\s0-9]{7,22}$/

function dateChipLabel(value: string) {
  const date = parseDateStr(value)
  if (!date) return { weekday: '', day: value }
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    day: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }
}

export function BookForm({
  services,
  vehicles,
  booking,
  initialServiceSlug,
  whatsappHref,
}: {
  services: BookingServiceOption[]
  vehicles: BookingVehicleOption[]
  booking: BookingSettings
  initialServiceSlug?: string
  whatsappHref: string
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [serviceId, setServiceId] = useState(
    () => services.find((service) => service.slug === initialServiceSlug)?.id ?? '',
  )
  const [vehicleMake, setVehicleMake] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleYear, setVehicleYear] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<BookResult | null>(null)

  const selectedService = services.find((service) => service.id === serviceId)
  const quickDates = useMemo(() => nextOpenDates(booking, 5), [booking])
  const years = useMemo(() => {
    const top = new Date().getFullYear() + 1
    return Array.from({ length: top - 1989 }, (_, index) => top - index)
  }, [])

  const { data: availability, error: availabilityError, isLoading } = useSWR(
    date ? `/api/availability?date=${date}` : null,
    fetchAvailability,
    { revalidateOnFocus: false },
  )

  const slots = availability?.slots ?? []
  const availableCount = slots.filter((slot) => slot.available).length
  const currentYear = new Date().getFullYear()

  const vehicleLabel = [vehicleYear, vehicleMake, vehicleModel].filter(Boolean).join(' ').trim()

  function validateStep(target: 1 | 2 | 3) {
    const next: Record<string, string> = {}
    if (step === 1) {
      if (!serviceId) next.serviceId = 'Choose a service from the list.'
      if (!vehicleMake.trim()) next.vehicleMake = 'Enter the vehicle make.'
      if (!vehicleModel.trim()) next.vehicleModel = 'Enter the vehicle model.'
      if (!/^(19|20)\d{2}$/.test(vehicleYear)) next.vehicleYear = 'Choose the model year.'
    }
    if (step === 2) {
      if (!parseDateStr(date) || date < todayStr()) next.date = 'Choose a date from today onward.'
      if (!time) next.time = 'Pick an available time slot.'
    }
    if (step === 3) {
      if (name.trim().length < 2) next.name = 'Enter your full name.'
      if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
      if (!PHONE_PATTERN.test(phone.trim())) next.phone = 'Enter a phone number we can reach you on.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setFormError('')
      return false
    }
    setFormError('')
    return true
  }

  function goTo(target: 1 | 2 | 3) {
    if (target > step && !validateStep(target)) return
    setStep(target)
    setErrors({})
  }

  function pickDate(value: string) {
    setDate(value)
    setTime('')
    setErrors((previous) => ({ ...previous, date: '', time: '' }))
  }

  async function submit() {
    if (!validateStep(3) || submitting) return
    setSubmitting(true)
    setFormError('')
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          serviceId,
          vehicleMake,
          vehicleModel,
          vehicleYear,
          date,
          time,
          notes,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        const fields = (data?.fields ?? {}) as Record<string, string>
        setErrors(fields)
        setFormError(data?.error || 'We could not send your booking. Please call the workshop instead.')
        if (fields.time || fields.date) setStep(2)
        else if (fields.serviceId || fields.vehicleMake || fields.vehicleModel || fields.vehicleYear) {
          setStep(1)
        }
        return
      }
      setResult({
        code: data.code,
        serviceTitle: data.appointment.serviceTitle,
        date: data.appointment.date,
        time: data.appointment.time,
        vehicle: data.appointment.vehicle,
      })
    } catch {
      setFormError('Network error. Check your connection and try again, or call the workshop.')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setResult(null)
    setStep(1)
    setServiceId('')
    setVehicleMake('')
    setVehicleModel('')
    setVehicleYear('')
    setDate('')
    setTime('')
    setName('')
    setEmail('')
    setPhone('')
    setNotes('')
    setErrors({})
    setFormError('')
  }

  if (result) {
    return (
      <div className="success-panel" role="status">
        <span className="success-panel__icon" aria-hidden="true">
          <Check size={26} />
        </span>
        <h2 className="success-panel__title">Booking received.</h2>
        <p className="success-panel__code">
          <CalendarDays size={18} aria-hidden="true" />
          {result.code}
        </p>
        <div className="summary-box" style={{ width: '100%' }}>
          <div className="summary-box__row">
            <dt>Service</dt>
            <dd>{result.serviceTitle}</dd>
          </div>
          <div className="summary-box__row">
            <dt>Vehicle</dt>
            <dd>{result.vehicle}</dd>
          </div>
          <div className="summary-box__row">
            <dt>When</dt>
            <dd>
              {formatBookingDate(result.date)} · {formatTimeLabel(result.time)}
            </dd>
          </div>
        </div>
        <p className="success-panel__text">
          Keep your reference code handy. The workshop will confirm your slot by phone or email the
          same working day. If anything changes, message us with the code.
        </p>
        <div className="success-panel__actions">
          <a className="btn btn-accent" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Message us on WhatsApp
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Book another service
          </button>
          <Link className="btn btn-ghost" href="/">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="form-card">
      <ol className="steps-nav" aria-label="Booking steps">
        {STEP_LABELS.map((label, index) => {
          const number = (index + 1) as 1 | 2 | 3
          const state = number === step ? 'is-active' : number < step ? 'is-done' : ''
          return (
            <li key={label}>
              <button
                type="button"
                className={`steps-nav__tab ${state}`}
                aria-current={number === step ? 'step' : undefined}
                aria-controls="book-panel"
                onClick={() => (number < step ? goTo(number) : undefined)}
                disabled={number > step}
              >
                <span aria-hidden="true">{number < step ? <Check size={12} /> : number}</span>
                {label}
              </button>
            </li>
          )
        })}
      </ol>

      <div id="book-panel" aria-live="polite">
        {step === 1 ? (
          <div className="step-pane">
            <h2 className="step-pane__title">What are we looking at?</h2>
            <p className="step-pane__hint">
              Choose the service and tell us about the vehicle. We use this to set the right amount
              of bay time.
            </p>

            <div className="field">
              <label htmlFor="book-service">Service</label>
              <select
                id="book-service"
                className="select"
                value={serviceId}
                aria-invalid={Boolean(errors.serviceId)}
                onChange={(event) => setServiceId(event.target.value)}
              >
                <option value="">Choose a service…</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title} — {service.startingPrice}
                  </option>
                ))}
              </select>
              {errors.serviceId ? <p className="field-error">{errors.serviceId}</p> : null}
            </div>

            {vehicles.length > 0 ? (
              <div className="field">
                <span className="field-label">Quick pick your vehicle</span>
                <div className="quick-vehicles" role="group" aria-label="Quick pick your vehicle">
                  {vehicles.map((vehicle) => {
                    const active =
                      vehicleMake === vehicle.make && vehicleModel === vehicle.model
                    return (
                      <button
                        key={vehicle.id}
                        type="button"
                        className="quick-vehicle"
                        aria-pressed={active}
                        onClick={() => {
                          setVehicleMake(vehicle.make)
                          setVehicleModel(vehicle.model)
                          setVehicleYear(
                            String(Math.min(currentYear, vehicle.yearTo) >= vehicle.yearFrom
                              ? Math.min(currentYear, vehicle.yearTo)
                              : vehicle.yearTo),
                          )
                          setErrors((previous) => ({
                            ...previous,
                            vehicleMake: '',
                            vehicleModel: '',
                            vehicleYear: '',
                          }))
                        }}
                      >
                        {vehicle.make} {vehicle.model}
                      </button>
                    )
                  })}
                </div>
                <p className="field-hint">Or type it in below — both work.</p>
              </div>
            ) : null}

            <div className="form-grid">
              <div className="field">
                <label htmlFor="book-make">Make</label>
                <input
                  id="book-make"
                  className="input"
                  value={vehicleMake}
                  autoComplete="off"
                  aria-invalid={Boolean(errors.vehicleMake)}
                  onChange={(event) => setVehicleMake(event.target.value)}
                  placeholder="e.g. Toyota"
                />
                {errors.vehicleMake ? <p className="field-error">{errors.vehicleMake}</p> : null}
              </div>
              <div className="field">
                <label htmlFor="book-model">Model</label>
                <input
                  id="book-model"
                  className="input"
                  value={vehicleModel}
                  autoComplete="off"
                  aria-invalid={Boolean(errors.vehicleModel)}
                  onChange={(event) => setVehicleModel(event.target.value)}
                  placeholder="e.g. Camry"
                />
                {errors.vehicleModel ? <p className="field-error">{errors.vehicleModel}</p> : null}
              </div>
              <div className="field">
                <label htmlFor="book-year">Year</label>
                <select
                  id="book-year"
                  className="select"
                  value={vehicleYear}
                  aria-invalid={Boolean(errors.vehicleYear)}
                  onChange={(event) => setVehicleYear(event.target.value)}
                >
                  <option value="">Select year…</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                {errors.vehicleYear ? <p className="field-error">{errors.vehicleYear}</p> : null}
              </div>
            </div>

            <div className="step-pane__actions">
              <span />
              <button type="button" className="btn btn-accent" onClick={() => goTo(2)}>
                Check availability
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="step-pane">
            <h2 className="step-pane__title">When suits you?</h2>
            <p className="step-pane__hint">
              Slots are {booking.slotMinutes} minutes. Only times with a free bay are shown as
              available.
            </p>

            {quickDates.length > 0 ? (
              <div className="field">
                <span className="field-label">Next open days</span>
                <div className="date-row">
                  {quickDates.map((value) => {
                    const label = dateChipLabel(value)
                    return (
                      <button
                        key={value}
                        type="button"
                        className="date-chip"
                        aria-pressed={date === value}
                        onClick={() => pickDate(value)}
                      >
                        {label.weekday}
                        <strong>{label.day}</strong>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}

            <div className="field" style={{ maxWidth: 260 }}>
              <label htmlFor="book-date">Or pick any date</label>
              <input
                id="book-date"
                type="date"
                className="input"
                value={date}
                min={todayStr()}
                aria-invalid={Boolean(errors.date)}
                onChange={(event) => pickDate(event.target.value)}
              />
              {errors.date ? <p className="field-error">{errors.date}</p> : null}
            </div>

            <div className="field">
              <span className="field-label">Available times</span>
              {!date ? (
                <p className="field-hint">Choose a date above to see open slots.</p>
              ) : isLoading ? (
                <div className="skeleton-row" aria-label="Loading available times">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <span key={index} className="sk" style={{ width: 92, height: 44 }} />
                  ))}
                </div>
              ) : availabilityError ? (
                <p className="field-error" role="alert">
                  We could not load the times for that date. Check your connection and try again.
                </p>
              ) : availability && !availability.open ? (
                <p className="form-note">
                  The workshop is closed on that day. Pick one of the open days above.
                </p>
              ) : availableCount === 0 ? (
                <p className="form-note">
                  Every slot on {formatBookingDate(date)} is taken. Try another date, or{' '}
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    message us on WhatsApp
                  </a>{' '}
                  and we will squeeze you in if we can.
                </p>
              ) : (
                <>
                  <div className="slot-grid" role="group" aria-label="Available times">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        className="slot"
                        disabled={!slot.available}
                        aria-pressed={time === slot.time}
                        onClick={() => {
                          setTime(slot.time)
                          setErrors((previous) => ({ ...previous, time: '' }))
                        }}
                      >
                        {formatTimeLabel(slot.time)}
                      </button>
                    ))}
                  </div>
                  <p className="slot-note">
                    <span>{availableCount} open {availableCount === 1 ? 'slot' : 'slots'}</span>
                    <span>Crossed-out times are fully booked.</span>
                  </p>
                </>
              )}
              {errors.time ? <p className="field-error">{errors.time}</p> : null}
            </div>

            <div className="step-pane__actions">
              <button type="button" className="btn btn-ghost" onClick={() => goTo(1)}>
                <ArrowLeft size={16} aria-hidden="true" />
                Back
              </button>
              <button type="button" className="btn btn-accent" onClick={() => goTo(3)}>
                Continue
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="step-pane">
            <h2 className="step-pane__title">Where do we send the confirmation?</h2>
            <p className="step-pane__hint">
              We only use these details to confirm this booking and let you know when the car is
              ready.
            </p>

            <dl className="summary-box">
              <div className="summary-box__row">
                <dt>Service</dt>
                <dd>{selectedService?.title ?? '—'}</dd>
              </div>
              <div className="summary-box__row">
                <dt>Vehicle</dt>
                <dd>{vehicleLabel || '—'}</dd>
              </div>
              <div className="summary-box__row">
                <dt>When</dt>
                <dd>
                  {date ? `${formatBookingDate(date)} · ${formatTimeLabel(time)}` : '—'}
                </dd>
              </div>
            </dl>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="book-name">Full name</label>
                <input
                  id="book-name"
                  className="input"
                  value={name}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => setName(event.target.value)}
                />
                {errors.name ? <p className="field-error">{errors.name}</p> : null}
              </div>
              <div className="field">
                <label htmlFor="book-phone">Phone</label>
                <input
                  id="book-phone"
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
                <label htmlFor="book-email">Email</label>
                <input
                  id="book-email"
                  className="input"
                  type="email"
                  value={email}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => setEmail(event.target.value)}
                />
                {errors.email ? <p className="field-error">{errors.email}</p> : null}
              </div>
              <div className="field span-2">
                <label htmlFor="book-notes">
                  Anything we should know? <span className="field-hint">(optional)</span>
                </label>
                <textarea
                  id="book-notes"
                  className="textarea"
                  value={notes}
                  maxLength={1200}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Warning lights, noises, when it started, previous work…"
                />
              </div>
            </div>

            {formError ? (
              <p className="form-alert" role="alert">
                {formError}
              </p>
            ) : null}

            <div className="step-pane__actions">
              <button type="button" className="btn btn-ghost" onClick={() => goTo(2)} disabled={submitting}>
                <ArrowLeft size={16} aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                className="btn btn-accent btn-lg"
                aria-busy={submitting}
                disabled={submitting}
                onClick={submit}
              >
                {submitting ? 'Sending booking…' : 'Confirm booking'}
                {!submitting ? <ArrowRight size={17} aria-hidden="true" /> : null}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
