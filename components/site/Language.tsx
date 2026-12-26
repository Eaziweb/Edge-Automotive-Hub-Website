'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { LANG_COOKIE, LANGUAGES, isLangCode, type LangCode } from '@/lib/i18n'

export function LanguageSwitcher({
  lang = 'en',
  compact = false,
}: {
  lang?: LangCode
  compact?: boolean
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function change(next: string) {
    if (!isLangCode(next) || next === lang) return
    // The cookie is read by server components, so the next render is already translated.
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    startTransition(() => router.refresh())
  }

  return (
    <label className={`lang-switch ${compact ? 'lang-switch--compact' : ''}`}>
      <span className="sr-only">Language</span>
      <select
        className="lang-switch__select"
        value={lang}
        aria-busy={pending}
        data-no-translate
        onChange={(event) => change(event.target.value)}
      >
        {LANGUAGES.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  )
}
