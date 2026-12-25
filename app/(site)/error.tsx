'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { RotateCw } from 'lucide-react'

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[edge] Page error:', error)
  }, [error])

  return (
    <section className="section">
      <div className="shell shell--narrow">
        <div className="success-panel" role="alert">
          <p className="kicker">Something went wrong</p>
          <h1 className="success-panel__title">We slipped a gear.</h1>
          <p className="success-panel__text">
            This page could not load — often it is just a dropped connection or a database that is
            waking up. Try again, or head back to the home page.
          </p>
          <div className="success-panel__actions">
            <button type="button" className="btn btn-accent" onClick={reset}>
              <RotateCw size={16} aria-hidden="true" />
              Try again
            </button>
            <Link className="btn btn-ghost" href="/">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
