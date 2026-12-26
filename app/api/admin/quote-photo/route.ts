import crypto from 'node:crypto'
import { apiError, apiOk, readJson } from '@/lib/api'
import { getDb } from '@/lib/db'
import { canAccess, getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

function credentials() {
  const url = process.env.CLOUDINARY_URL ? new URL(process.env.CLOUDINARY_URL) : null
  return {
    cloud: process.env.CLOUDINARY_CLOUD_NAME || url?.hostname,
    key: process.env.CLOUDINARY_API_KEY || url?.username,
    secret: process.env.CLOUDINARY_API_SECRET || url?.password,
  }
}

export async function DELETE(request: Request) {
  const staff = await getCurrentUser()
  if (!staff || !canAccess(staff, 'quotes')) return apiError('Not allowed.', 403)
  const { id, photo } = (await readJson(request)) as { id?: string; photo?: string }
  const quotes = getDb().collection('quote')
  const filter = { _id: String(id) as never, photos: String(photo) as never }
  if (!(await quotes.findOne(filter))) return apiError('Photo not found.', 404)

  const publicId = String(photo).match(/\/image\/upload\/(?:v\d+\/)?(.+)\.\w+$/)?.[1]
  if (publicId) {
    const { cloud, key, secret } = credentials()
    if (!cloud || !key || !secret) return apiError('Cloudinary keys are missing.', 500)
    const timestamp = String(Math.floor(Date.now() / 1000))
    const public_id = decodeURIComponent(publicId)
    const signature = crypto
      .createHash('sha1')
      .update(`invalidate=true&public_id=${public_id}&timestamp=${timestamp}${secret}`)
      .digest('hex')
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, {
      method: 'POST',
      body: new URLSearchParams({ public_id, timestamp, invalidate: 'true', api_key: key, signature }),
    })
    const result = await response.json().catch(() => null)
    if (result?.result !== 'ok' && result?.result !== 'not found') {
      return apiError('Cloudinary could not delete the photo.', 502)
    }
  }

  await quotes.updateOne(filter, { $pull: { photos: String(photo) } as never })
  return apiOk({})
}
