import { apiError, apiOk, readJson } from '@/lib/api'
import { getSettings } from '@/lib/data'
import { getDb } from '@/lib/db'
import { adminInbox, sendMail, siteUrl } from '@/lib/email'
import { notifyByEmail } from '@/lib/notify'
import { canAccess, getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const staff = await getCurrentUser()
  if (!staff || !canAccess(staff, 'quotes')) return apiError('Not allowed.', 403)
  const { id } = (await readJson(request)) as { id?: string }
  const quote = await getDb().collection('quote').findOne({ _id: String(id) as never })
  if (!quote) return apiError('Quote not found.', 404)

  const declined = quote.status === 'declined'
  const settings = await getSettings()
  const title = declined ? `Update on quote ${quote.code}` : `Your quote ${quote.code} is ready`
  const href = `/account?tab=quotes&quote=${quote.code}`
  const sent = await sendMail({
    to: quote.email,
    replyTo: adminInbox(settings.email),
    subject: title,
    text: [
      `Hi ${quote.name},`,
      `Vehicle: ${quote.vehicle}`,
      `Service: ${quote.serviceTitle}`,
      declined ? 'This quote has been marked as declined.' : `Price: ${quote.estimate || 'We will confirm by phone'}`,
      quote.estimateNotes ? `Details: ${quote.estimateNotes}` : '',
      '',
      `View your quote: ${siteUrl()}${href}`,
      `Questions? Call us on ${settings.phone}`,
    ].join('\n'),
  })
  await notifyByEmail(quote.email, {
    userId: quote.userId || undefined,
    title,
    body: declined ? quote.estimateNotes || 'Quote declined.' : `Price: ${quote.estimate || 'to be confirmed'}. ${quote.estimateNotes || ''}`,
    href,
  })
  return apiOk({ emailed: sent })
}
