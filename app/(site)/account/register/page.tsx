import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { BellRing, CalendarDays, Car, FileText } from 'lucide-react'
import { getAccountUser } from '@/lib/session'
import { AccountAuthForm } from '@/components/site/AccountAuthForm'
import { PageHead } from '@/components/site/PageHead'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Create your account',
  robots: { index: false, follow: false },
}

export default async function AccountRegisterPage() {
  const user = await getAccountUser()
  if (user) redirect('/account')

  return (
    <>
      <PageHead
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Create an account' }]}
        title={
          <>
            <span className="line">Join</span>
            <span className="line">My garage.</span>
          </>
        }
        lead="Free, optional and quick. Keep every vehicle, booking, quote and service record in one place — and get reminders before your next service is due."
        art={{ src: '/images/art-account.webp', alt: 'Illustration of a driver holding a car key fob and a folder of service records.' }}
      />

      <section className="section">
        <div className="shell auth-grid">
          <AccountAuthForm mode="register" />
          <aside className="form-aside">
            <div className="info-card">
              <h2 className="info-card__title">What you get</h2>
              <ul className="info-card__list acct-perks">
                <li>
                  <Car size={16} aria-hidden="true" /> Save your vehicles once and reuse them
                </li>
                <li>
                  <CalendarDays size={16} aria-hidden="true" /> Every booking and service record in one view
                </li>
                <li>
                  <FileText size={16} aria-hidden="true" /> Quote requests and estimates tracked
                </li>
                <li>
                  <BellRing size={16} aria-hidden="true" /> Reminders before appointments and services
                </li>
              </ul>
            </div>
            <div className="info-card">
              <h2 className="info-card__title">No pressure</h2>
              <p className="info-card__text">
                Booking a service or requesting a quote never requires signing in. Your data is used
                only to look after your vehicles and never sold.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
