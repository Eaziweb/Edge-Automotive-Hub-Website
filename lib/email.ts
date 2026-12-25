interface MailInput {
  to: string
  subject: string
  text: string
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export async function sendMail(input: MailInput) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey || !from || !input.to) return false
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
      signal: AbortSignal.timeout(6000),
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
