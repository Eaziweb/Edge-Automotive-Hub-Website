import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getCurrentUser } from '@/lib/session'
import { getSettings } from '@/lib/data'
import { LoginForm } from '@/components/admin/LoginForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff sign in',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  const user = await getCurrentUser()
  if (user) redirect('/admin')

  let brandName = 'Edge Automotive Hub'
  let brandSub = 'Service · Repair · Recovery'
  let logo = '/images/logo.svg'
  try {
    const settings = await getSettings()
    brandName = settings.brandName
    brandSub = settings.brandSub
    logo = settings.logo || logo
  } catch {
    // Fall back to defaults when the database is not reachable yet.
  }

  return (
    <main className="login">
      <section className="login__art on-ink">
        <Link className="brand" href="/" aria-label={`${brandName} — website`}>
          <Image
            src={logo}
            alt=""
            width={42}
            height={42}
            className="brand__logo"
            unoptimized={logo.endsWith('.svg')}
          />
          <span className="brand__text">
            <span className="brand__name">{brandName}</span>
            <span className="brand__sub">{brandSub}</span>
          </span>
        </Link>

        <h1 className="login__art-title">
          <span className="thin">Workshop</span>
          <span className="thick">
            Control<em>.</em>
          </span>
        </h1>

        <p className="login__art-foot">
          Bookings, quotes, roadside calls, the public website and team access — one quiet
          workspace. Sign in with the account your superadmin created.
        </p>
      </section>

      <section className="login__side">
        <div className="login__box">
          <Link className="login__back" href="/">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to website
          </Link>
          <div>
            <h2 className="login__title">Staff sign in</h2>
            <p className="login__sub">Use your workshop admin email and password.</p>
          </div>
          <LoginForm />
          <p className="login__note">
            Accounts are created and managed by the superadmin in Team &amp; access. If you are
            locked out, contact the workshop owner.
          </p>
        </div>
      </section>
    </main>
  )
}
