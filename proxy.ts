import { NextResponse, type NextRequest } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

// Opening the site (typed address, bookmark, Google) goes to the dashboard when signed in.
// Clicking "Home" inside the site still shows the homepage.
export function proxy(request: NextRequest) {
  const from = request.headers.get('sec-fetch-site')
  const arriving = from === 'none' || from === 'cross-site'
  if (arriving && !request.nextUrl.search && getSessionCookie(request)) {
    return NextResponse.redirect(new URL('/start', request.url))
  }
  return NextResponse.next()
}

export const config = { matcher: '/' }
