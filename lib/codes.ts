import crypto from 'node:crypto'

export function referenceCode(prefix: string) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let body = ''
  for (const byte of crypto.randomBytes(6)) body += alphabet[byte % alphabet.length]
  return `${prefix}-${body}`
}

export async function uniqueReferenceCode(
  prefix: string,
  exists: (code: string) => Promise<boolean>,
) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = referenceCode(prefix)
    if (!(await exists(code))) return code
  }
  return `${prefix}-${Date.now().toString(34).toUpperCase().slice(-6)}`
}
