import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="section" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
      <div className="shell shell--narrow" style={{ textAlign: 'center' }}>
        <Image
          src="/images/logo.svg"
          alt=""
          width={56}
          height={56}
          unoptimized
          style={{ margin: '0 auto 22px' }}
        />
        <p className="kicker" style={{ justifyContent: 'center' }}>
          Error 404
        </p>
        <h1 className="display display-xl" style={{ marginTop: 14 }}>
          <span className="display--outline" style={{ display: 'block' }}>
            Wrong
          </span>
          <span style={{ display: 'block' }}>turn.</span>
        </h1>
        <p className="lead" style={{ margin: '20px auto 0', textAlign: 'center' }}>
          This page is not in the workshop. Head back to the home page, or book a service while you
          are here.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 26 }}>
          <Link className="btn btn-accent btn-lg" href="/">
            Back to home
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost btn-lg" href="/services">
            Browse services
          </Link>
        </div>
      </div>
    </main>
  )
}
