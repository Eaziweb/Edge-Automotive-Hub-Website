import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BellRing, CalendarDays, Car, FileText } from 'lucide-react'
import { getAccountUser } from '@/lib/session'
import { AccountAuthForm } from '@/components/site/AccountAuthForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign in to My garage',
  robots: { index: false, follow: false },
}

export default async function AccountLoginPage() {
  const user = await getAccountUser()
  if (user) redirect('/account')

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Sign in</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line">Welcome</span>
            <span className="line">back.</span>
          </h1>
          <p className="lead page-head__sub">
            Sign in to My garage to see your bookings, quotes, saved vehicles and service history.
            Booking without an account still works exactly as before.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="shell auth-grid">
          <AccountAuthForm mode="login" />
          <aside className="form-aside">
            <div className="info-card">
              <h2 className="info-card__title">What&apos;s inside My garage</h2>
              <ul className="info-card__list acct-perks">
                <li>
                  <Car size={16} aria-hidden="true" /> My vehicles — save the cars you bring to us
                </li>
                <li>
                  <CalendarDays size={16} aria-hidden="true" /> My appointments — upcoming and past
                </li>
                <li>
                  <FileText size={16} aria-hidden="true" /> My quotes — track estimates in naira
                </li>
                <li>
                  <BellRing size={16} aria-hidden="true" /> Notifications — confirmations and reminders
                </li>
              </ul>
            </div>
            <div className="info-card info-card--ink">
              <h2 className="info-card__title">Rather not sign in?</h2>
              <p className="info-card__text">
                You can book a service, request a quote or message us on WhatsApp without an account.
              </p>
              <div className="info-card__list">
                <Link href="/book">Book a service</Link>
                <Link href="/quote">Request a quote</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
