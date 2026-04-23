import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { UserSession } from '@/types'

const SESSION_SECRET = process.env.SESSION_SECRET || 'fallback-secret-change-in-production'
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours

function shouldUseSecureCookies(): boolean {
  if (process.env.SECURE_COOKIES === 'true') return true
  if (process.env.SECURE_COOKIES === 'false') return false
  return process.env.NODE_ENV === 'production'
}

// Convert secret to Uint8Array for jose
const secretKey = new TextEncoder().encode(SESSION_SECRET)

/**
 * Create a new JWT session token
 */
export async function createSessionToken(user: UserSession): Promise<string> {
  const token = await new SignJWT({ 
    id: user.id, 
    username: user.username, 
    role: user.role 
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secretKey)
  
  return token
}

/**
 * Verify and decode a session token
 */
export async function verifySessionToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey)
    return {
      id: payload.id as number,
      username: payload.username as string,
      role: payload.role as string,
    } as UserSession
  } catch {
    return null
  }
}

/**
 * Set session cookie
 */
export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  const secureCookies = shouldUseSecureCookies()
  
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

/**
 * Clear session cookie
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}

/**
 * Get current session from request
 */
export async function getSession(req?: NextRequest): Promise<UserSession | null> {
  let token: string | undefined
  
  if (req) {
    // Get from request cookies (middleware)
    token = req.cookies.get('session')?.value
  } else {
    // Get from cookies (server components/actions)
    const cookieStore = await cookies()
    token = cookieStore.get('session')?.value
  }
  
  if (!token) return null
  
  return verifySessionToken(token)
}

/**
 * Check if user is authenticated
 */
export async function requireAuth(req?: NextRequest): Promise<UserSession> {
  const session = await getSession(req)
  
  if (!session) {
    throw new Error('Unauthorized')
  }
  
  return session
}

/**
 * Check if user is admin
 */
export async function requireAdmin(req?: NextRequest): Promise<UserSession> {
  const session = await requireAuth(req)
  
  if (session.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required')
  }
  
  return session
}

/**
 * Generate CSRF token
 */
export function generateCsrfToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Set CSRF cookie
 */
export async function setCsrfCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  const secureCookies = shouldUseSecureCookies()
  
  cookieStore.set('csrf_token', token, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'strict',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

/**
 * Get CSRF token from cookie
 */
export async function getCsrfToken(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get('csrf_token')?.value
}

/**
 * Verify CSRF token
 */
export async function verifyCsrfToken(token: string): Promise<boolean> {
  const storedToken = await getCsrfToken()
  return storedToken === token
}
