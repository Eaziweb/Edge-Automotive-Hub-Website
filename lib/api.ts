import { NextResponse } from 'next/server'

export function apiOk(data: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status })
}

export function apiError(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status })
}

export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for') || ''
  const real = request.headers.get('x-real-ip') || ''
  return (forwarded.split(',')[0] || real || 'local').trim()
}
