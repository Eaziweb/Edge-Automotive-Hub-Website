'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { whatsappLink } from '@/lib/format'
import { VEHICLE_STORAGE_KEY } from '@/lib/whatsapp'
import { WhatsAppGlyph } from './SocialIcon'

export function readStoredVehicle() {
  try {
    return window.localStorage.getItem(VEHICLE_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function rememberVehicle(vehicle: string) {
  try {
    if (vehicle.trim()) window.localStorage.setItem(VEHICLE_STORAGE_KEY, vehicle.trim())
  } catch {
    // Storage can be blocked; the message simply stays generic.
  }
}

export function WhatsAppCTA({
  number,
  message,
  includeVehicle = false,
  className = 'btn btn-wa',
  children,
  label,
}: {
  number: string
  message: string
  includeVehicle?: boolean
  className?: string
  children?: ReactNode
  label?: string
}) {
  const [vehicle, setVehicle] = useState('')

  useEffect(() => {
    if (!includeVehicle) return
    const sync = () => setVehicle(readStoredVehicle())
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('edge:vehicle', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('edge:vehicle', sync)
    }
  }, [includeVehicle])

  const text =
    includeVehicle && vehicle && !message.includes(vehicle)
      ? `${message} I drive a ${vehicle}.`
      : message

  return (
    <a
      className={className}
      href={whatsappLink(number, text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <WhatsAppGlyph size={17} />
      {children}
    </a>
  )
}
