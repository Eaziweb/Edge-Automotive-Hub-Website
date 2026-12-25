export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

const MAX_PUBLIC_BYTES = 5 * 1024 * 1024
const MAX_ADMIN_BYTES = 8 * 1024 * 1024

export function sniffImageType(buffer: Buffer): string | null {
  if (buffer.length < 12) return null
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png'
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }
  if (buffer.subarray(4, 12).toString('ascii').includes('ftypavif')) return 'image/avif'
  return null
}

export interface ValidatedFile {
  ok: boolean
  error?: string
  buffer?: Buffer
  type?: string
}

export async function validateImageFile(
  file: FormDataEntryValue | null,
  options: { maxBytes?: number } = {},
): Promise<ValidatedFile> {
  const maxBytes = options.maxBytes ?? MAX_PUBLIC_BYTES
  if (!file || typeof file === 'string') {
    return { ok: false, error: 'No image was received. Choose a photo and try again.' }
  }
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, error: 'Only JPG, PNG, WebP or AVIF images are accepted.' }
  }
  if (file.size > maxBytes) {
    const limit = Math.round(maxBytes / (1024 * 1024))
    return { ok: false, error: `That image is too large. Keep photos under ${limit}MB.` }
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  const sniffed = sniffImageType(buffer)
  if (!sniffed) {
    return { ok: false, error: 'That file does not look like a supported image.' }
  }
  return { ok: true, buffer, type: sniffed }
}

export function validateUploadFolder(value: FormDataEntryValue | null) {
  const allowed = ['services', 'vehicles', 'content', 'reviews', 'general']
  const folder = typeof value === 'string' ? value : 'general'
  return allowed.includes(folder) ? folder : 'general'
}

export { MAX_PUBLIC_BYTES, MAX_ADMIN_BYTES }
