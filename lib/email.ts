interface MailInput {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export function emailFrom() {
  return process.env.EMAIL_FROM || ''
}

// The inbox that receives new bookings, quotes and contact messages.
export function adminInbox(settingsEmail?: string) {
  return (process.env.ADMIN_EMAIL || settingsEmail || 'edgeautomotivehub@gmail.com').trim()
}

export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return (process.env.BETTER_AUTH_URL || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Turns a plain-text message into a branded email. Lines ending in a link become buttons.
function brandedHtml(subject: string, text: string) {
  const body = text
    .split('\n')
    .map((raw) => {
      const line = raw.replace(/(^|\s)(\/(account|admin|book|quote)\b\S*)/g, `$1${siteUrl()}$2`)
      const match = line.match(/^(.*?)\s*((?:https?:\/\/|tel:)\S+)$/)
      if (match) {
        const label = match[1].replace(/[:\s]+$/, '') || 'Open'
        return `<p style="margin:14px 0"><a href="${escapeHtml(match[2])}" style="display:inline-block;background:#1e3a8a;color:#ffffff;padding:12px 18px;border-radius:6px;text-decoration:none;font-weight:bold">${escapeHtml(label)}</a></p>`
      }
      return line.trim() ? `<p style="margin:6px 0">${escapeHtml(line)}</p>` : '<br>'
    })
    .join('')
  return `<div style="background:#eef1f6;padding:24px 12px;font-family:Arial,sans-serif;color:#111111">
<div style="max-width:560px;margin:auto;background:#ffffff;border-radius:10px;overflow:hidden">
<div style="background:#172554;color:#ffffff;padding:20px 24px;font-size:20px;font-weight:bold;border-bottom:4px solid #ffb020">Edge Automotive Hub</div>
<div style="padding:24px;font-size:15px;line-height:1.5"><h1 style="font-size:19px;margin:0 0 16px">${escapeHtml(subject)}</h1>${body}</div>
<div style="padding:16px 24px;background:#f8f9fa;color:#6b7280;font-size:12px">Service · Repair · Recovery${siteUrl() ? ` · <a href="${siteUrl()}">Visit our website</a>` : ''}</div>
</div></div>`
}

export async function sendMail(input: MailInput) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey || !from || !input.to) return false
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        html: input.html || brandedHtml(input.subject, input.text),
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      console.error('[edge] Email provider rejected a message:', response.status)
      return false
    }
    return true
  } catch (error) {
    console.error('[edge] Email send failed:', error instanceof Error ? error.message : error)
    return false
  }
}
