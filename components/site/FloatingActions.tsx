'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowUp, PhoneCall } from 'lucide-react'
import { telLink, whatsappLink } from '@/lib/format'
import { pageWhatsAppMessage, VEHICLE_STORAGE_KEY } from '@/lib/whatsapp'
import type { SiteSettings } from '@/lib/types'
import { WhatsAppGlyph } from './SocialIcon'

export function FloatingActions({
  settings,
  services,
}: {
  settings: SiteSettings
  services: { slug: string; title: string }[]
}) {
  const pathname = usePathname() || '/'
  const [showTop, setShowTop] = useState(false)
  const [vehicle, setVehicle] = useState('')

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 640)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sync = () => {
      try {
        setVehicle(window.localStorage.getItem(VEHICLE_STORAGE_KEY) || '')
      } catch {
        setVehicle('')
      }
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('edge:vehicle', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('edge:vehicle', sync)
    }
  }, [])

  const message = pageWhatsAppMessage(settings, pathname, { services, vehicle })
  const href = whatsappLink(settings.whatsapp, message)

  return (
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
          <PhoneCall size={19} aria-hidden="true" />
          <span className="floater__label">Call us</span>
        </a>
        <a
          className="floater floater--wa"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          key={pathname}
        >
          <WhatsAppGlyph size={21} />
          <span className="floater__label">Chat on WhatsApp</span>
        </a>
    </div>
  )
}
