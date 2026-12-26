'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { signIn, signUp } from '@/lib/auth-client'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AccountAuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your full name.')
      return
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (mode === 'register' && password.length < 10) {
      setError('Use a password of at least 10 characters.')
      return
    }
    if (!password) {
      setError('Enter your password.')
      return
    }

    setBusy(true)
    try {
      const result =
        mode === 'register'
          ? await signUp.email({
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password,
            })
          : await signIn.email({ email: email.trim().toLowerCase(), password })
      if (result.error) {
        setError(
          mode === 'register'
            ? result.error.message || 'We could not create that account. Try signing in instead.'
            : 'Email or password is incorrect, or this account is suspended.',
        )
        return
      }
      router.replace('/account')
      router.refresh()
    } catch {
      setError('We could not reach the sign-in service. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form-card auth-card" onSubmit={onSubmit} noValidate>
      {mode === 'register' ? (
        <div className="field">
          <label htmlFor="auth-name">Full name</label>
          <input
            id="auth-name"
            className="input"
            value={name}
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="auth-email">Email address</label>
        <input
          id="auth-email"
          className="input"
          type="email"
          value={email}
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          className="input"
          type="password"
          value={password}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          minLength={mode === 'register' ? 10 : undefined}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {mode === 'register' ? (
          <p className="field-hint">At least 10 characters. Used only to sign in to your garage.</p>
        ) : null}
      </div>

      {error ? (
        <p className="form-alert" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-accent btn-lg btn-block" aria-busy={busy} disabled={busy}>
        {busy
          ? mode === 'register'
            ? 'Creating account…'
            : 'Signing in…'
          : mode === 'register'
            ? 'Create my account'
            : 'Sign in to My garage'}
        {!busy ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>

      <p className="auth-card__switch">
        {mode === 'register' ? (
          <>
            Already have an account? <Link href="/account/login">Sign in</Link>
          </>
        ) : (
          <>
            New here? <Link href="/account/register">Create a free account</Link>
          </>
        )}
      </p>
      <p className="auth-card__note">
        <ShieldCheck size={15} aria-hidden="true" />
        Booking a service or asking for a quote never requires an account. Signing in simply keeps
        your vehicles, bookings and quotes together.
      </p>
    </form>
  )
}
