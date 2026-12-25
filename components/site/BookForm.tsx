'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import useSWR from 'swr'
import { ArrowLeft, ArrowRight, ArrowUpRight, BellRing, CalendarDays, Check, Clock } from 'lucide-react'
import { nextOpenDates, parseDateStr, todayStr } from '@/lib/slots'
import { formatBookingDate, formatTimeLabel, whatsappLink } from '@/lib/format'
import type { BookingSettings } from '@/lib/types'
import { WhatsAppGlyph } from './SocialIcon'
import { rememberVehicle } from './WhatsAppCTA'

export interface BookingServiceOption {
  id: string
  slug: string
  title: string
  startingPrice: string
  duration: string
  popular: boolean
  group: string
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
  emailed: boolean
}

const STEP_LABELS = ['Service & vehicle', 'Date & time', 'Your details']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+().\s0-9-]{7,22}$/

function dateChipLabel(value: string) {
  const date = parseDateStr(value)
  if (!date) return { weekday: '', day: value }
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    day: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }
}

function scrollToCard(node: HTMLElement | null) {
  if (!node) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

function askForNotifications(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  const notify = async () => {
    try {
      const registration = await navigator.serviceWorker?.ready
      if (registration) {
        await registration.showNotification(title, {
          body,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          tag: 'edge-booking',
        })
      } else {
        new Notification(title, { body, icon: '/icons/icon-192.png' })
      }
    } catch {
      try {
        new Notification(title, { body, icon: '/icons/icon-192.png' })
      } catch {
        // Notifications are a convenience; the booking is already saved.
      }
    }
  }

  if (Notification.permission === 'granted') {
    void notify()
    return
  }
  if (Notification.permission === 'default') {
    void Notification.requestPermission().then((permission) => {
      if (permission === 'granted') void notify()
    })
  }
}

export function BookForm({
  services,
  vehicles,
  booking,
  initialServiceSlug,
  whatsappNumber,
  brandName,
  prefill,
}: {
  services: BookingServiceOption[]
  vehicles: BookingVehicleOption[]
  booking: BookingSettings
  initialServiceSlug?: string
  whatsappNumber: string
  brandName: string
  prefill?: { name?: string; email?: string; phone?: string }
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
  const [name, setName] = useState(prefill?.name ?? '')
  const [email, setEmail] = useState(prefill?.email ?? '')
  const [phone, setPhone] = useState(prefill?.phone ?? '')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<BookResult | null>(null)
  const [notifyState, setNotifyState] = useState<'idle' | 'on' | 'blocked' | 'unsupported'>('idle')
  const cardRef = useRef<HTMLDivElement | null>(null)

  const selectedService = services.find((service) => service.id === serviceId)
  const popularServices = useMemo(() => services.filter((service) => service.popular), [services])
  const otherServices = useMemo(() => services.filter((service) => !service.popular), [services])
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

  useEffect(() => {
    if (vehicleMake.trim() || vehicleModel.trim()) {
      rememberVehicle([vehicleYear, vehicleMake, vehicleModel].filter(Boolean).join(' '))
      window.dispatchEvent(new Event('edge:vehicle'))
    }
  }, [vehicleMake, vehicleModel, vehicleYear])

  function validateStep() {
    const next: Record<string, string> = {}
    if (step === 1) {
      if (!serviceId) next.serviceId = 'Choose a service from the list.'
      if (!vehicleMake.trim()) next.vehicleMake = 'Enter the vehicle make.'
      if (!vehicleModel.trim()) next.vehicleModel = 'Enter the vehicle model.'
      if (vehicleYear && !/^(19|20)\d{2}$/.test(vehicleYear)) next.vehicleYear = 'Choose a valid model year.'
    }
    if (step === 2) {
      if (!parseDateStr(date) || date < todayStr()) next.date = 'Choose a date from today onward.'
      if (!time) next.time = 'Pick an available time slot.'
    }
    if (step === 3) {
      if (name.trim().length < 2) next.name = 'Enter your full name.'
      if (email.trim() && !EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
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

  function moveTo(target: 1 | 2 | 3) {
    setStep(target)
    setErrors({})
    window.requestAnimationFrame(() => scrollToCard(cardRef.current))
  }

  function goTo(target: 1 | 2 | 3) {
    if (target > step && !validateStep()) return
    moveTo(target)
  }

  function pickDate(value: string) {
    setDate(value)
    setTime('')
    setErrors((previous) => ({ ...previous, date: '', time: '' }))
  }

  async function submit() {
    if (!validateStep() || submitting) return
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
        if (fields.time || fields.date) moveTo(2)
        else if (fields.serviceId || fields.vehicleMake || fields.vehicleModel || fields.vehicleYear) {
          moveTo(1)
        }
        return
      }
      rememberVehicle(String(data.appointment.vehicle || vehicleLabel))
      window.dispatchEvent(new Event('edge:vehicle'))
      const nextResult: BookResult = {
        code: data.code,
        serviceTitle: data.appointment.serviceTitle,
        date: data.appointment.date,
        time: data.appointment.time,
        vehicle: data.appointment.vehicle,
        emailed: Boolean(data.emailed),
      }
      setResult(nextResult)
      setNotifyState('Notification' in window ? 'on' : 'unsupported')
      askForNotifications(
        `Booking received — ${nextResult.code}`,
        `${nextResult.serviceTitle} on ${formatBookingDate(nextResult.date)} at ${formatTimeLabel(nextResult.time)}. We will confirm shortly.`,
      )
      window.requestAnimationFrame(() => scrollToCard(cardRef.current))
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
    setName(prefill?.name ?? '')
    setEmail(prefill?.email ?? '')
    setPhone(prefill?.phone ?? '')
    setNotes('')
    setErrors({})
    setFormError('')
    setNotifyState('idle')
    window.requestAnimationFrame(() => scrollToCard(cardRef.current))
  }

  if (result) {
    const confirmLink = whatsappLink(
      whatsappNumber,
      `Hello ${brandName}, I just booked a service (ref ${result.code}). Service: ${result.serviceTitle}. When: ${formatBookingDate(result.date)} at ${formatTimeLabel(result.time)}. Vehicle: ${result.vehicle}. Please confirm my slot.`,
    )

    return (
      <div className="success-panel" role="status" ref={cardRef}>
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
          Keep your reference code handy. The workshop confirms your slot by phone or WhatsApp the
          same working day.
          {result.emailed
            ? ' A confirmation email is on its way.'
            : ' Add an email next time if you want a copy in your inbox.'}
        </p>
        {notifyState !== 'unsupported' ? (
          <p className="form-note">
            <BellRing size={15} aria-hidden="true" /> We&apos;ll notify this device about your
            booking if notifications are allowed.
          </p>
        ) : null}
        <div className="success-panel__actions">
          <a className="btn btn-wa" href={confirmLink} target="_blank" rel="noopener noreferrer">
            <WhatsAppGlyph size={16} />
            Confirm on WhatsApp
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Book another service
          </button>
          <Link className="btn btn-ghost" href="/account">
            Track in My garage
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="form-card" ref={cardRef}>
      <ol className="steps-nav" aria-label="Booking steps" style={{ '--step': step - 1 } as CSSProperties}>
        <span className="steps-nav__blob" aria-hidden="true" />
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
                {popularServices.length > 0 ? (
                  <optgroup label="Popular with Lagos drivers">
                    {popularServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title} — {service.startingPrice || 'On assessment'}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                {otherServices.length > 0 ? (
                  <optgroup label="All services">
                    {otherServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title} — {service.startingPrice || 'On assessment'}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
              {selectedService ? (
                <p className="field-hint">
                  <Clock size={13} aria-hidden="true" /> Typical time: {selectedService.duration || 'varies'} ·{' '}
                  {selectedService.startingPrice || 'On assessment'}
                </p>
              ) : null}
              {errors.serviceId ? <p className="field-error">{errors.serviceId}</p> : null}
            </div>

            {vehicles.length > 0 ? (
              <div className="field">
                <span className="field-label">Quick pick your vehicle</span>
                <div className="quick-vehicles" role="group" aria-label="Quick pick your vehicle">
                  {vehicles.map((vehicle) => {
                    const active = vehicleMake === vehicle.make && vehicleModel === vehicle.model
                    return (
                      <button
                        key={vehicle.id}
                        type="button"
                        className="quick-vehicle"
                        aria-pressed={active}
                        onClick={() => {
                          setVehicleMake(vehicle.make)
                          setVehicleModel(vehicle.model)
                          setVehicleYear('')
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
                <p className="field-hint">
                  Or type it in below — year is optional. Current year range:{' '}
                  {vehicles[0]?.yearFrom}–{Math.max(currentYear, vehicles[0]?.yearTo ?? currentYear)}.
                </p>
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
                <label htmlFor="book-year">
                  Year <span className="field-hint">(optional)</span>
                </label>
                <select
                  id="book-year"
                  className="select"
                  value={vehicleYear}
                  aria-invalid={Boolean(errors.vehicleYear)}
                  onChange={(event) => setVehicleYear(event.target.value)}
                >
                  <option value="">Not sure / skip</option>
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
                  Every slot on {formatBookingDate(date)} is taken. Try another date, or message us
                  on WhatsApp and we will squeeze you in if we can.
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
                    <span>
                      {availableCount} open {availableCount === 1 ? 'slot' : 'slots'}
                    </span>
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
              ready. Email is optional — WhatsApp and phone always work.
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
                <dd>{date ? `${formatBookingDate(date)} · ${formatTimeLabel(time)}` : '—'}</dd>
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
                <label htmlFor="book-email">
                  Email <span className="field-hint">(optional)</span>
                </label>
                <input
                  id="book-email"
                  className="input"
                  type="email"
                  value={email}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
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
