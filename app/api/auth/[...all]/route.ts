import { toNextJsHandler } from 'better-auth/next-js'
import { auth } from '@/lib/auth'
import { ensureSeeded } from '@/lib/db'

const handler = toNextJsHandler(auth)

async function prepare(request: Request) {
  try {
    await ensureSeeded()
  } catch (error) {
    console.error('[edge] Seeding failed before an auth request:', error)
  }
  return request
}

export async function GET(request: Request) {
  return handler.GET(await prepare(request))
}

export async function POST(request: Request) {
  return handler.POST(await prepare(request))
}
