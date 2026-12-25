import { apiError, apiOk, clientIp } from '@/lib/api'
import { isCloudinaryConfigured, uploadImage } from '@/lib/cloudinary'
import { MAX_PUBLIC_BYTES, validateImageFile } from '@/lib/images'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limit = rateLimit(`photo:${clientIp(request)}`, 12, 15 * 60 * 1000)
  if (!limit.ok) return apiError('Too many uploads. Please wait a little before trying again.', 429)

  if (!isCloudinaryConfigured()) {
    return apiError(
      'Photo upload is not connected yet. Add your Cloudinary keys to enable it, or send photos on WhatsApp.',
      503,
      { code: 'PHOTO_UPLOAD_UNAVAILABLE' },
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return apiError('The upload could not be read. Try again.', 400)
  }

  const checked = await validateImageFile(form.get('photo'), { maxBytes: MAX_PUBLIC_BYTES })
  if (!checked.ok || !checked.buffer) return apiError(checked.error ?? 'Invalid image.', 400)

  try {
    const result = await uploadImage(checked.buffer, { folder: 'quote-requests' })
    return apiOk({ url: result.url }, 201)
  } catch (error) {
    console.error('[edge] Quote photo upload failed:', error)
    return apiError('The photo could not be uploaded right now. Try again or use WhatsApp.', 502)
  }
}
