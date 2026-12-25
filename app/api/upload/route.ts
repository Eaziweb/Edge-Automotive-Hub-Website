import { apiError, apiOk } from '@/lib/api'
import { isCloudinaryConfigured, uploadImage } from '@/lib/cloudinary'
import { MAX_ADMIN_BYTES, validateImageFile, validateUploadFolder } from '@/lib/images'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return apiError('You need to sign in to upload images.', 401)

  if (!isCloudinaryConfigured()) {
    return apiError(
      'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET, or paste an image URL instead.',
      503,
      { code: 'CLOUDINARY_NOT_CONFIGURED' },
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return apiError('The upload could not be read. Try again.', 400)
  }

  const folder = validateUploadFolder(form.get('folder'))
  if (user.role !== 'superadmin' && !user.permissions.includes('content')) {
    const allowed: Record<string, boolean> = {
      services: user.permissions.includes('services'),
      vehicles: user.permissions.includes('vehicles'),
      content: false,
      reviews: false,
      general: true,
    }
    if (!allowed[folder]) {
      return apiError('You do not have permission to upload images for that section.', 403)
    }
  }

  const checked = await validateImageFile(form.get('file'), { maxBytes: MAX_ADMIN_BYTES })
  if (!checked.ok || !checked.buffer) return apiError(checked.error ?? 'Invalid image.', 400)

  try {
    const result = await uploadImage(checked.buffer, { folder })
    return apiOk({ url: result.url }, 201)
  } catch (error) {
    console.error('[edge] Admin image upload failed:', error)
    return apiError('The image could not be uploaded to Cloudinary. Try again.', 502)
  }
}
