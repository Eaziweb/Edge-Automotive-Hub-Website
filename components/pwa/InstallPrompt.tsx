'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

type WindowWithPrompt = Window & { __edgeInstallPrompt?: BeforeInstallPromptEvent }
type Mode = 'native' | 'samsung' | 'ios' | 'android'

const DISMISS_KEY = 'edge:install-dismissed'
const DISMISS_MS = 60 * 60 * 1000 // ask again 1 hour after "Not now"

const TEXT: Record<Mode, string> = {
  native: 'Add the workshop to your home screen for one-tap booking and 24/7 roadside help.',
  samsung: 'Installing often fails in Samsung Internet. Open this page in Chrome, then tap Install.',
  ios: 'Tap the Share button, then choose “Add to Home Screen”.',
  android: 'Open your browser menu, then choose “Install” or “Add to Home screen”.',
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function manualMode(): Mode | null {
  const ua = navigator.userAgent
  if (/SamsungBrowser/i.test(ua)) return 'samsung'
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  return /Android/i.test(ua) ? 'android' : null
}

function remember() {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

function recentlyDismissed() {
  try {
    return Date.now() - Number(window.localStorage.getItem(DISMISS_KEY) ?? 0) < DISMISS_MS
  } catch {
    return false
  }
}

function openInChrome() {
  const { host, pathname, search, href } = window.location
  window.location.href =
    `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;` +
    `S.browser_fallback_url=${encodeURIComponent(href)};end`
}

export function InstallPrompt() {
  const [mode, setMode] = useState<Mode | null>(null)
  const deferred = useRef<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return
    const win = window as WindowWithPrompt
    const manual = manualMode()
    let timer: number | undefined

    const show = (next: Mode, delay: number) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMode(next), delay)
    }
    const useNative = (event?: BeforeInstallPromptEvent) => {
      if (!event || manual === 'samsung') return
      deferred.current = event
      show('native', 1000)
    }
    const onPrompt = (event: Event) => {
      event.preventDefault()
      useNative(event as BeforeInstallPromptEvent)
    }
    const onReady = () => useNative(win.__edgeInstallPrompt)
    const onInstalled = () => {
      setMode(null)
      remember()
    }

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('edge:installready', onReady)
    window.addEventListener('appinstalled', onInstalled)

    // Fallback instructions if the browser never offers a native prompt.
    if (manual) show(manual, 2500)
    onReady()

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('edge:installready', onReady)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const dismiss = useCallback(() => {
    setMode(null)
    remember()
  }, [])

  async function install() {
    const prompt = deferred.current
    if (!prompt) return setMode('android')
    deferred.current = null
    ;(window as WindowWithPrompt).__edgeInstallPrompt = undefined
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      if (choice.outcome === 'accepted') setMode(null)
      else dismiss()
    } catch {
      setMode('android')
    }
  }

  if (!mode) return null

  return (
    <aside className="install-card is-open" role="dialog" aria-modal="false" aria-labelledby="install-card-title">
      <Image src="/icons/icon-192.png" alt="" width={46} height={46} className="install-card__logo" />
      <div>
        <p className="install-card__title" id="install-card-title">Install Edge Automotive Hub</p>
        <p className="install-card__text">{TEXT[mode]}</p>
        <div className="install-card__actions">
          {mode === 'native' || mode === 'samsung' ? (
            <button type="button" className="btn btn-accent btn-sm" onClick={mode === 'native' ? install : openInChrome}>
              <Download size={15} aria-hidden="true" />
              {mode === 'native' ? 'Install app' : 'Open in Chrome'}
            </button>
          ) : null}
          <button type="button" className="btn btn-on-ink btn-sm" onClick={dismiss}>Not now</button>
        </div>
      </div>
      <button type="button" className="install-card__close" onClick={dismiss} aria-label="Dismiss install prompt">
        <X size={17} aria-hidden="true" />
      </button>
    </aside>
  )
}
