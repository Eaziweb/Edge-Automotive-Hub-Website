'use client'

import { useEffect } from 'react'

export function SessionKeepAlive() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState === 'visible') {
        fetch('/api/auth/get-session', { cache: 'no-store' }).catch(() => {})
      }
    }
    ping()
    const timer = window.setInterval(ping, 15 * 60 * 1000)
    document.addEventListener('visibilitychange', ping)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', ping)
    }
  }, [])
  return null
}
