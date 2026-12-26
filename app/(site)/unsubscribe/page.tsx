import type { Metadata } from 'next'
import Link from 'next/link'
import { MailX } from 'lucide-react'
import { ensureSeeded, getDb } from '@/lib/db'
import { PageHead } from '@/components/site/PageHead'
import { UnsubscribeForm } from '@/components/site/UnsubscribeForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Unsubscribe from the newsletter',
  robots: { index: false, follow: false },
}

function maskEmail(email: string) {
  const [local, domain] = email.split('@')
  if (!domain) return email
  const visible = local.slice(0, 2)
  return `${visible}${'•'.repeat(Math.max(local.length - visible.length, 2))}@${domain}`
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token: rawToken } = await searchParams
  const token = typeof rawToken === 'string' ? rawToken : ''
  let subscriber: { email: string; active: boolean } | null = null

  if (token.length >= 16 && token.length <= 128) {
    await ensureSeeded()
    const doc = await getDb().collection('subscriber').findOne({ unsubscribeToken: token })
    if (doc) {
      subscriber = { email: String(doc.email ?? ''), active: doc.active !== false }
    }
  }

  return (
    <>
      <PageHead
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Newsletter' }, { label: 'Unsubscribe' }]}
        title={
          <>
            <span className="line">Owner&apos;s list</span>
            <span className="line">preferences.</span>
          </>
        }
      />
      <section className="section section--tight">
        <div className="shell shell--narrow">
          {subscriber ? (
            <UnsubscribeForm
              token={token}
              maskedEmail={maskEmail(subscriber.email)}
              initiallyActive={subscriber.active}
            />
          ) : (
            <div className="unsubscribe-card">
              <span className="unsubscribe-card__icon" aria-hidden="true">
                <MailX size={22} />
              </span>
              <h2 className="step-pane__title">This link has expired.</h2>
              <p className="step-pane__hint">
                The unsubscribe link is no longer valid. If you are still receiving emails you do not
                want, reply to any of them and we will remove you by hand.
              </p>
              <div className="step-pane__actions">
                <Link className="btn btn-ghost" href="/">
                  Back to the site
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
