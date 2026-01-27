import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from '@/lib/i18n/config'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip API routes, static files, and Next.js internals
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|webp|css|js)$/)
  ) {
    return NextResponse.next()
  }

  // Extract locale from pathname
  const pathSegments = pathname.split('/').filter(Boolean)
  const firstSegment = pathSegments[0]

  // Check if first segment is a valid locale
  const isValidLocale = SUPPORTED_LOCALES.includes(firstSegment as any)
  
  // If pathname starts with a locale, validate it
  if (isValidLocale) {
    // Valid locale, allow request
    return NextResponse.next()
  }

  // If pathname doesn't start with locale but starts with /blog, redirect to default locale
  if (pathname.startsWith('/blog') || pathname === '/') {
    const newUrl = request.nextUrl.clone()
    const locale = DEFAULT_LOCALE
    // Preserve full path including /blog
    newUrl.pathname = `/${locale}${pathname === '/' ? '/blog' : pathname}`
    return NextResponse.redirect(newUrl)
  }

  // For other paths, check if they should have locale prefix
  // Allow direct access to /blog (will be handled by app/blog/page.tsx)
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

