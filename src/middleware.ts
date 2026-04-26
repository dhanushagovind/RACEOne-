import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSession } from './lib/auth'

// Public routes that don't require authentication
const PUBLIC_ROUTES = ['/login', '/api/auth/login', '/api/v1/auth/login']

// API routes that don't require authentication
const PUBLIC_API_ROUTES = ['/api/auth/login', '/api/v1/auth/login']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Allow public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next()
  }
  
  // Allow public API routes
  if (PUBLIC_API_ROUTES.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }
  
  // Check for session
  const session = await getSession(request)
  
  if (!session) {
    // Redirect to login for page requests
    if (!pathname.startsWith('/api/')) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
    
    // Return 401 for API requests
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // Restrict settings page to admins only
  if (pathname === '/dashboard/settings' && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Students should stay in CAPSTONE flow, but allow Explore discovery page.
  const studentAllowedRoutes = ['/dashboard', '/dashboard/explore', '/dashboard/ria']
  if (
    session.role !== 'ADMIN' &&
    pathname.startsWith('/dashboard') &&
    !studentAllowedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))
  ) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  // Add user info to request headers for API routes
  if (pathname.startsWith('/api/')) {
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', String(session.id))
    requestHeaders.set('x-user-role', session.role)
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
