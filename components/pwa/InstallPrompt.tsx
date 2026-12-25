'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, Share, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

interface WindowWithPrompt extends Window {
  __edgeInstallPrompt?: BeforeInstallPromptEvent
}

const DISMISS_KEY = 'edge:install-dismissed'
const DISMISS_DAYS = 14

function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function isIosSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return isIos && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)
}

export function InstallPrompt() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'native' | 'ios' | null>(null)
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null)
  const timerRef = useRef<number | null>(null)

  const eligible = useCallback(() => {
    if (isStandalone()) return false
    try {
      const raw = window.localStorage.getItem(DISMISS_KEY)
      if (raw && Date.now() - Number(raw) < DISMISS_DAYS * 24 * 60 * 60 * 1000) return false
    } catch {
      // Storage can be unavailable in private browsing; show the prompt anyway.
    }
    return true
  }, [])

  const schedule = useCallback(
    (kind: 'native' | 'ios', delay: number) => {
      if (!eligible()) return
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setMode(kind)
        setOpen(true)
      }, delay)
    },
    [eligible],
  )

  useEffect(() => {
    const win = window as WindowWithPrompt

    if (win.__edgeInstallPrompt) {
      deferredRef.current = win.__edgeInstallPrompt
      schedule('native', 2500)
    }

    const onReady = () => {
      deferredRef.current = win.__edgeInstallPrompt ?? null
      if (deferredRef.current) schedule('native', 2500)
    }

    const onInstalled = () => {
      setOpen(false)
      try {
        window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
      } catch {
        // Ignore storage failures.
      }
    }

    window.addEventListener('edge:installready', onReady)
    window.addEventListener('appinstalled', onInstalled)

    if (isIosSafari()) schedule('ios', 5000)

    return () => {
      window.removeEventListener('edge:installready', onReady)
      window.removeEventListener('appinstalled', onInstalled)
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [schedule])

  const dismiss = useCallback(() => {
    setOpen(false)
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // Ignore storage failures.
    }
  }, [])

  const install = useCallback(async () => {
    const prompt = deferredRef.current
    if (!prompt) {
      dismiss()
      return
    }
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (choice.outcome === 'accepted') setOpen(false)
    else dismiss()
    deferredRef.current = null
    ;(window as WindowWithPrompt).__edgeInstallPrompt = undefined
  }, [dismiss])

  if (!open || !mode) return null

  return (
    <aside
      className="install-card is-open"
      role="dialog"
      aria-modal="false"
      aria-labelledby="install-card-title"
      aria-describedby="install-card-text"
    >
      <Image src="/icons/icon-192.png" alt="" width={46} height={46} className="install-card__logo" />
      <div>
        <p className="install-card__title" id="install-card-title">
          Install Edge Automotive Hub
        </p>
        <p className="install-card__text" id="install-card-text">
          {mode === 'native'
            ? 'Add the workshop to your home screen for one-tap booking and 24/7 roadside help.'
            : 'Tap the Share button, then choose “Add to Home Screen” to keep the workshop one tap away.'}
        </p>
        <div className="install-card__actions">
          {mode === 'native' ? (
            <button type="button" className="btn btn-accent btn-sm" onClick={install}>
              <Download size={15} aria-hidden="true" />
              Install app
            </button>
          ) : (
            <span className="pill pill--new">
              <Share size={12} aria-hidden="true" />
              Share menu
            </span>
          )}
          <button type="button" className="btn btn-on-ink btn-sm" onClick={dismiss}>
            Not now
          </button>
        </div>
      </div>
      <button type="button" className="install-card__close" onClick={dismiss} aria-label="Dismiss install prompt">
        <X size={17} aria-hidden="true" />
      </button>
    </aside>
  )
}
