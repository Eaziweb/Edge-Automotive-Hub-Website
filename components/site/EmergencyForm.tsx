'use client'

import { useState } from 'react'
import { MapPin } from 'lucide-react'

export function LocationButton({ onFound }: { onFound: (lat: number, lng: number) => void }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function locate(precise = true) {
    if (!window.isSecureContext || !navigator.geolocation) {
      setMessage('Location needs a secure (https) page. Please type where you are.')
      return
    }
    setBusy(true)
    setMessage('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false)
        setMessage(`Location added (within about ${Math.round(coords.accuracy)} m).`)
        onFound(coords.latitude, coords.longitude)
      },
      (error) => {
        // GPS can be slow indoors: retry once using network location.
        if (precise && error.code !== error.PERMISSION_DENIED) return locate(false)
        setBusy(false)
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? 'Location is blocked. Allow it in your browser settings, or type where you are.'
            : 'Could not find you. Please type where you are.',
        )
      },
      { enableHighAccuracy: precise, timeout: 12000, maximumAge: 30000 },
    )
  }

  return (
    <div className="field">
      <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => locate()}>
        <MapPin size={15} aria-hidden="true" />
        {busy ? 'Finding you…' : 'Use my location'}
      </button>
      {message ? <p className="field-hint" role="status">{message}</p> : null}
    </div>
  )
}
