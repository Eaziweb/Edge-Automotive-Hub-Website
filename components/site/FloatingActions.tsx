'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUp, MessageCircle, Phone } from 'lucide-react'
import { telLink, whatsappLink } from '@/lib/format'
import type { SiteSettings } from '@/lib/types'

export function FloatingActions({ settings }: { settings: SiteSettings }) {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 640)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Link className="emergency-pill on-ink" href="/emergency" aria-label="24/7 roadside help">
        <span className="pulse-dot" aria-hidden="true" />
        <span>24/7 Roadside</span>
        <span className="emergency-pill__short">Roadside</span>
      </Link>

      <div className="floaters">
        {showTop ? (
          <button
            type="button"
            className="floater floater--top"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={17} aria-hidden="true" />
          </button>
        ) : null}
        <a
          className="floater floater--call"
          href={telLink(settings.phone)}
          aria-label={`Call the workshop on ${settings.phone}`}
        >
          <Phone size={19} aria-hidden="true" />
        </a>
        <a
          className="floater floater--wa"
          href={whatsappLink(settings.whatsapp, settings.whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          <MessageCircle size={20} aria-hidden="true" />
        </a>
      </div>
    </>
  )
}
