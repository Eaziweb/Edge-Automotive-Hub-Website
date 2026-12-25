'use client'

import { useState } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+()\-.\s0-9]{7,22}$/

export function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  function validate() {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Enter your name.'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) next.phone = 'Enter a valid phone number.'
    if (subject.trim().length < 2) next.subject = 'Add a short subject.'
    if (message.trim().length < 10) next.message = 'Write at least a sentence or two.'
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
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setErrors((data?.fields ?? {}) as Record<string, string>)
        setFormError(data?.error || 'Your message could not be sent. Please call the workshop instead.')
        return
      }
      setSent(true)
    } catch {
      setFormError('Network error. Check your connection and try again, or call the workshop.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="success-panel" role="status">
        <span className="success-panel__icon" aria-hidden="true">
          <Check size={26} />
        </span>
        <h2 className="success-panel__title">Message sent.</h2>
        <p className="success-panel__text">
          Thanks {name.split(' ')[0]} — your message is with the workshop. We reply within one
          working day, usually much sooner.
        </p>
        <div className="success-panel__actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setSent(false)
              setSubject('')
              setMessage('')
            }}
          >
            Send another message
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="ct-name">Name</label>
          <input
            id="ct-name"
            className="input"
            value={name}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => setName(event.target.value)}
          />
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="ct-phone">
            Phone <span className="field-hint">(optional)</span>
          </label>
          <input
            id="ct-phone"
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
          <label htmlFor="ct-email">Email</label>
          <input
            id="ct-email"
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
          <label htmlFor="ct-subject">Subject</label>
          <input
            id="ct-subject"
            className="input"
            value={subject}
            aria-invalid={Boolean(errors.subject)}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Booking question, fleet servicing, feedback…"
          />
          {errors.subject ? <p className="field-error">{errors.subject}</p> : null}
        </div>
        <div className="field span-2">
          <label htmlFor="ct-message">Message</label>
          <textarea
            id="ct-message"
            className="textarea"
            value={message}
            maxLength={2000}
            aria-invalid={Boolean(errors.message)}
            onChange={(event) => setMessage(event.target.value)}
          />
          {errors.message ? <p className="field-error">{errors.message}</p> : null}
        </div>
      </div>

      {formError ? (
        <p className="form-alert" role="alert" style={{ marginTop: 16 }}>
          {formError}
        </p>
      ) : null}

      <div style={{ marginTop: 20 }}>
        <button type="submit" className="btn btn-accent btn-lg" aria-busy={submitting} disabled={submitting}>
          {submitting ? 'Sending…' : 'Send message'}
          {!submitting ? <ArrowUpRight size={17} aria-hidden="true" /> : null}
        </button>
      </div>
    </form>
  )
}
