'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, MailX, MailCheck } from 'lucide-react'
import { unsubscribeByToken } from '@/app/(site)/unsubscribe/actions'

export function UnsubscribeForm({
  token,
  maskedEmail,
  initiallyActive,
}: {
  token: string
  maskedEmail: string
  initiallyActive: boolean
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>(initiallyActive ? 'idle' : 'done')
  const [message, setMessage] = useState('')

  async function confirm() {
    if (state === 'sending') return
    setState('sending')
    const result = await unsubscribeByToken(token)
    if (!result.ok) {
      setState('error')
      setMessage(result.error)
      return
    }
    setState('done')
  }

  if (state === 'done') {
    return (
      <div className="unsubscribe-card" role="status">
        <span className="unsubscribe-card__icon" aria-hidden="true">
          <MailCheck size={22} />
        </span>
        <h2 className="step-pane__title">You&apos;re off the list.</h2>
        <p className="step-pane__hint">
          {maskedEmail} will no longer receive the owner&apos;s list emails. Booking confirmations and
          quote replies are separate and still arrive when you contact the workshop.
        </p>
        <div className="step-pane__actions">
          <Link className="btn btn-ghost" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to the site
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="unsubscribe-card">
      <span className="unsubscribe-card__icon" aria-hidden="true">
        <MailX size={22} />
      </span>
      <h2 className="step-pane__title">Unsubscribe {maskedEmail}?</h2>
      <p className="step-pane__hint">
        You will stop receiving maintenance tips, offers and workshop announcements. You can join
        again at any time from the homepage.
      </p>
      {state === 'error' ? (
        <p className="form-alert" role="alert">
          {message}
        </p>
      ) : null}
      <div className="step-pane__actions">
        <Link className="btn btn-ghost" href="/">
          Keep me on the list
        </Link>
        <button
          type="button"
          className="btn btn-accent"
          aria-busy={state === 'sending'}
          disabled={state === 'sending'}
          onClick={confirm}
        >
          {state === 'sending' ? 'Unsubscribing…' : 'Unsubscribe'}
        </button>
      </div>
    </div>
  )
}
