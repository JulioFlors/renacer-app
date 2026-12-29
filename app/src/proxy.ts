import type { NextRequest } from 'next/server'

import { NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isLoginRoute = pathname === '/auth/login'
  const sessionCookie =
    request.cookies.get('renacer.session_token') ||
    request.cookies.get('__Secure-renacer.session_token')

  if (!isLoginRoute && !sessionCookie) {
    const url = request.nextUrl.clone()

    url.pathname = '/auth/login'
    url.searchParams.set('callbackUrl', pathname)

    return NextResponse.redirect(url)
  }

  if (isLoginRoute && sessionCookie) {
    const url = request.nextUrl.clone()

    url.pathname = '/'
    url.search = ''

    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|manifest.webmanifest|icons/|images/|fonts/).*)',
  ],
}
