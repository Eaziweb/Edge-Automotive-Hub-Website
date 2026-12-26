import { apiError, apiOk } from '@/lib/api'
import { getSettings } from '@/lib/data'
import { getDb } from '@/lib/db'
import { telLink, whatsappLink } from '@/lib/format'
import { getAccountUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const user = await getAccountUser()
  if (!user) return apiError('Please sign in.', 401)
  const code = new URL(request.url).searchParams.get('code') ?? ''
  const settings = await getSettings()
  const quote = code
    ? await getDb().collection('quote').findOne({
        code,
        $or: [{ userId: user.id }, { email: user.email.toLowerCase() }],
      })
    : null
  return apiOk({
    call: telLink(settings.phone),
    chat: whatsappLink(settings.whatsapp, `Hello ${settings.brandName}, I have a question${code ? ` about ${code}` : ''}.`),
    quote: quote
      ? {
          vehicle: quote.vehicle,
          service: quote.serviceTitle,
          description: quote.description,
          status: quote.status,
          estimate: quote.estimate ?? '',
          notes: quote.estimateNotes ?? '',
          photos: quote.photos ?? [],
        }
      : null,
  })
}
