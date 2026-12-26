import crypto from 'node:crypto'
import { apiError, apiOk, readJson } from '@/lib/api'
import { ensureSeeded, getDb } from '@/lib/db'
import { nowIso } from '@/lib/format'
import { getAccountUser } from '@/lib/session'
import { customerVehicleSchema, flattenIssues } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = await getAccountUser()
  if (!user) return apiError('Sign in to manage your vehicles.', 401)
  await ensureSeeded()
  const docs = await getDb()
    .collection('customerVehicle')
    .find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()
  return apiOk({
    vehicles: docs.map((doc) => ({
      id: String(doc._id),
      make: String(doc.make ?? ''),
      model: String(doc.model ?? ''),
      year: String(doc.year ?? ''),
      plate: String(doc.plate ?? ''),
      notes: String(doc.notes ?? ''),
    })),
  })
}

export async function POST(request: Request) {
  const user = await getAccountUser()
  if (!user) return apiError('Sign in to manage your vehicles.', 401)

  const parsed = customerVehicleSchema.safeParse(await readJson(request))
  if (!parsed.success) {
    return apiError('Please check the highlighted fields.', 400, { fields: flattenIssues(parsed.error) })
  }
  const data = parsed.data
  await ensureSeeded()
  const collection = getDb().collection('customerVehicle')
  const now = nowIso()
  const record = {
    make: data.make,
    model: data.model,
    year: data.year || '',
    plate: data.plate || '',
    notes: data.notes || '',
    updatedAt: now,
  }

  if (data.id) {
    const result = await collection.updateOne(
      { _id: data.id as never, userId: user.id },
      { $set: record },
    )
    if (!result.matchedCount) return apiError('That vehicle could not be found.', 404)
    return apiOk({ id: data.id })
  }

  const id = crypto.randomUUID()
  await collection.insertOne({
    _id: id as never,
    userId: user.id,
    ...record,
    createdAt: now,
  })
  return apiOk({ id }, 201)
}

export async function DELETE(request: Request) {
  const user = await getAccountUser()
  if (!user) return apiError('Sign in to manage your vehicles.', 401)
  const body = (await readJson(request)) as Record<string, unknown>
  const id = typeof body.id === 'string' ? body.id : ''
  if (!id) return apiError('That vehicle could not be found.', 400)
  await ensureSeeded()
  const result = await getDb()
    .collection('customerVehicle')
    .deleteOne({ _id: id as never, userId: user.id })
  if (!result.deletedCount) return apiError('That vehicle could not be found.', 404)
  return apiOk({})
}
