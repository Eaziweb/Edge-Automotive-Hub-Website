import crypto from 'node:crypto'
import { ObjectId } from 'mongodb'
import { apiError, apiOk, readJson } from '@/lib/api'
import { getDb } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

function userFilter(id: string) {
  const ids: unknown[] = [id]
  if (ObjectId.isValid(id)) ids.push(new ObjectId(id))
  return { _id: { $in: ids } as never }
}

// Frees Cloudinary space. Only touches files inside an avatars folder.
async function destroy(url: string) {
  const publicId = url.match(/\/image\/upload\/(?:v\d+\/)?(.+)\.\w+$/)?.[1]
  if (!publicId?.includes('avatars/')) return
  const env = process.env.CLOUDINARY_URL ? new URL(process.env.CLOUDINARY_URL) : null
  const cloud = process.env.CLOUDINARY_CLOUD_NAME || env?.hostname
  const key = process.env.CLOUDINARY_API_KEY || env?.username
  const secret = process.env.CLOUDINARY_API_SECRET || env?.password
  if (!cloud || !key || !secret) return
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = crypto.createHash('sha1')
    .update(`public_id=${publicId}&timestamp=${timestamp}${secret}`)
    .digest('hex')
  await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, {
    method: 'POST',
    body: new URLSearchParams({ public_id: publicId, timestamp, api_key: key, signature }),
  }).catch(() => {})
}

export async function GET() {
  const staff = await getCurrentUser()
  if (!staff) return apiError('Please sign in.', 401)
  const user = await getDb().collection('user').findOne(userFilter(staff.id))
  return apiOk({ image: user?.image ?? '' })
}

export async function PUT(request: Request) {
  const staff = await getCurrentUser()
  if (!staff) return apiError('Please sign in.', 401)
  const { url } = (await readJson(request)) as { url?: string }
  if (typeof url !== 'string' || (url && !url.startsWith('https://res.cloudinary.com/'))) {
    return apiError('That image address is not allowed.', 400)
  }
  const users = getDb().collection('user')
  const user = await users.findOne(userFilter(staff.id))
  if (!user) return apiError('Account not found.', 404)
  await users.updateOne(userFilter(staff.id), { $set: { image: url } })
  if (user.image && user.image !== url) await destroy(String(user.image))
  return apiOk({})
}
