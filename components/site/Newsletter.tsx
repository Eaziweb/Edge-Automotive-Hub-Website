'use client'

import { useState } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'
import { t, type LangCode } from '@/lib/i18n'
import type { NewsletterSettings } from '@/lib/types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Newsletter({
  lang = 'en',
  content,
}: {
  lang?: LangCode
  content: NewsletterSettings
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const next: { name?: string; email?: string } = {}
    if (name.trim().length < 2) next.name = 'Tell us your name.'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setState('sending')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.ok) {
        setErrors((data?.fields ?? {}) as { name?: string; email?: string })
        setState('error')
        setMessage(data?.error || 'We could not add you right now. Please try again.')
        return
      }
      setState('done')
      setMessage(data?.already ? 'You are already on the list — thank you.' : 'You are on the list. Watch your inbox.')
    } catch {
      setState('error')
      setMessage('Network error. Please try again.')
    }
  }

  return (
    <section className="newsletter" aria-labelledby="newsletter-title">
      <div className="shell newsletter__grid">
        <div className="newsletter__copy">
          {content.eyebrow ? <p className="eyebrow">{t(lang, content.eyebrow)}</p> : null}
          <h2 id="newsletter-title" className="display newsletter__title">
            <span className="split-lead">{t(lang, content.titleLead)}</span>
            <span>{t(lang, content.titleTail)}</span>
          </h2>
          <p className="newsletter__lead">{t(lang, content.lead)}</p>
        </div>

        <div className="newsletter__panel">
          {content.perks.length > 0 ? (
            <ul className="newsletter__perks">
              {content.perks.map((perk) => (
                <li key={perk}>
                  <Check size={15} aria-hidden="true" />
                  {t(lang, perk)}
                </li>
              ))}
            </ul>
          ) : null}

          {state === 'done' ? (
            <div className="newsletter__success" role="status">
              <span className="newsletter__success-icon" aria-hidden="true">
                <Mail size={18} />
              </span>
              <div>
                <strong>{t(lang, content.successTitle)}</strong>
                <p>{message}</p>
              </div>
            </div>
          ) : (
            <form className="newsletter__form" onSubmit={submit} noValidate>
              <div className="field">
                <label htmlFor="newsletter-name">Name</label>
                <input
                  id="newsletter-name"
                  className="input"
                  value={name}
                  autoComplete="given-name"
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="First name"
                />
                {errors.name ? <p className="field-error">{errors.name}</p> : null}
              </div>
              <div className="field">
                <label htmlFor="newsletter-email">Email</label>
                <input
                  id="newsletter-email"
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
              <button type="submit" className="btn btn-accent newsletter__submit" disabled={state === 'sending'}>
                {state === 'sending' ? 'Adding you…' : 'Subscribe'}
                {state === 'sending' ? null : <ArrowRight size={16} aria-hidden="true" />}
              </button>
              {state === 'error' ? (
                <p className="form-note" role="alert" style={{ gridColumn: '1 / -1' }}>
                  {message}
                </p>
              ) : null}
              {content.finePrint ? (
                <p className="newsletter__fine" style={{ gridColumn: '1 / -1' }}>
                  {content.finePrint}
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
