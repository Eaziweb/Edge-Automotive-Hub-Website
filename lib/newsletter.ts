import crypto from 'node:crypto'
import { siteUrl } from './site-url'
import type { NewsletterCampaign, SiteSettings } from './types'

export function unsubscribeToken() {
  return crypto.randomBytes(24).toString('hex')
}

export function unsubscribeUrl(token: string) {
  return `${siteUrl()}/unsubscribe?token=${encodeURIComponent(token)}`
}

export function firstNameOf(name: string) {
  return name.trim().split(/\s+/)[0] || 'there'
}

export function mergeTemplate(text: string, name: string, settings: SiteSettings) {
  return text
    .replace(/\{\{\s*name\s*\}\}/gi, firstNameOf(name))
    .replace(/\{\{\s*brand\s*\}\}/gi, settings.brandName)
    .replace(/\{\{\s*phone\s*\}\}/gi, settings.phone)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface CampaignMail {
  subject: string
  text: string
  html: string
}

export function buildCampaignMail(
  campaign: Pick<NewsletterCampaign, 'subject' | 'preview' | 'body'>,
  subscriber: { name: string; unsubscribeToken?: string },
  settings: SiteSettings,
): CampaignMail {
  const subject = mergeTemplate(campaign.subject, subscriber.name, settings)
  const preview = campaign.preview ? mergeTemplate(campaign.preview, subscriber.name, settings) : ''
  const body = mergeTemplate(campaign.body, subscriber.name, settings)
  const unsubscribe = subscriber.unsubscribeToken ? unsubscribeUrl(subscriber.unsubscribeToken) : ''
  const brand = settings.brandName

  const footer = [
    `${brand}${settings.address ? ` · ${settings.address}` : ''}`,
    settings.phone ? `Call ${settings.phone}` : '',
    unsubscribe ? `Unsubscribe: ${unsubscribe}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const text = [preview, preview ? '' : null, body, '', '—', footer].filter((line) => line !== null).join('\n')

  const paragraphs = body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(
      (block) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#111827">${escapeHtml(block).replace(/\n/g, '<br/>')}</p>`,
    )
    .join('')

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:#eef1f6;font-family:Arial,Helvetica,sans-serif;color:#111827">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preview || subject)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f6;padding:24px 12px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden">
            <tr>
              <td style="background:#1e3a8a;padding:22px 28px;color:#ffffff">
                <p style="margin:0;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;color:rgba(255,255,255,0.72)">${escapeHtml(brand)}</p>
                <h1 style="margin:6px 0 0;font-size:24px;line-height:1.25;color:#ffffff">${escapeHtml(subject)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px">
                ${preview ? `<p style="margin:0 0 20px;font-size:17px;line-height:1.55;font-weight:bold;color:#172554">${escapeHtml(preview)}</p>` : ''}
                ${paragraphs}
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px">
                  <tr>
                    <td style="border-radius:4px;background:#1e3a8a">
                      <a href="${siteUrl()}/book" style="display:inline-block;padding:12px 20px;color:#ffffff;font-size:15px;font-weight:bold;text-decoration:none">Book a service</a>
                    </td>
                    <td style="padding-left:10px">
                      <a href="${siteUrl()}/quote" style="display:inline-block;padding:12px 20px;color:#1e3a8a;font-size:15px;font-weight:bold;text-decoration:none;border:1px solid #b6bfcc;border-radius:4px">Request a quote</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;border-top:1px solid #dfe4ec;font-size:13px;line-height:1.6;color:#454c59">
                <p style="margin:0 0 4px;font-weight:bold;color:#111827">${escapeHtml(brand)}</p>
                ${settings.address ? `<p style="margin:0">${escapeHtml(settings.address)}</p>` : ''}
                ${settings.phone ? `<p style="margin:0">Call <a href="tel:${escapeHtml(settings.phone.replace(/\s+/g, ''))}" style="color:#1e3a8a">${escapeHtml(settings.phone)}</a></p>` : ''}
                ${
                  unsubscribe
                    ? `<p style="margin:12px 0 0"><a href="${unsubscribe}" style="color:#6b7280;text-decoration:underline">Unsubscribe from this list</a></p>`
                    : ''
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  return { subject, text, html }
}
