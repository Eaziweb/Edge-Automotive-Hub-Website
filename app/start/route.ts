import { NextResponse } from 'next/server'
import { getAccountUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

// Sends each visitor to the right starting page.
export async function GET(request: Request) {
  const user = await getAccountUser()
  // "?home" stops the proxy redirecting signed-out visitors back here.
  const path = !user ? '/?home=1' : user.role === 'customer' ? '/account' : '/admin'
  return NextResponse.redirect(new URL(path, request.url))
}
