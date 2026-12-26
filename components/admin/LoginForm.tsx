'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { signIn } from '@/lib/auth-client'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setBusy(true)
    try {
      const result = await signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(
          result.error.status === 429
            ? 'Too many attempts. Wait a minute and try again.'
            : 'Email or password is incorrect, or this account is suspended.',
        )
        setBusy(false)
        return
      }
      const session = await fetch('/api/auth/get-session', { cache: 'no-store' }).then((r) => r.json())
      const role = session?.user?.role
      if (role !== 'admin' && role !== 'superadmin') {
        setError(
          session
            ? 'This is a customer account, not a staff account.'
            : 'Sign-in did not stick. Allow cookies and use the main website address.',
        )
        setBusy(false)
        return
      }
      // Full load so no cached signed-out page is reused. Stays busy while leaving.
      window.location.replace('/admin')
    } catch {
      setError('We could not reach the sign-in service. Check your connection and try again.')
      setBusy(false)
    }
  }

  return (
    <form className="login__form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="login-email">Email address</label>
        <input id="login-email" className="input" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(error)} required />
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input id="login-password" className="input" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(error)} required />
      </div>
      {error ? <p className="form-alert" role="alert">{error}</p> : null}
      <button type="submit" className="btn btn-accent btn-lg btn-block" aria-busy={busy} disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in to the workspace'}
        {!busy ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>
    </form>
  )
}
