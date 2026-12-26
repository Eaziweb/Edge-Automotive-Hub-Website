import { cookies } from 'next/headers'
import { LANG_COOKIE, isLangCode, type LangCode } from './i18n'

export async function getLang(): Promise<LangCode> {
  try {
    const store = await cookies()
    const value = store.get(LANG_COOKIE)?.value
    return value && isLangCode(value) ? value : 'en'
  } catch {
    return 'en'
  }
}
