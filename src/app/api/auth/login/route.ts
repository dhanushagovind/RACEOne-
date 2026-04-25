import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSessionToken, setSessionCookie, generateCsrfToken, setCsrfCookie, getSession } from '@/lib/auth'
import { verifyPassword } from '@/lib/password'
import { isRateLimited, recordFailedAttempt, resetRateLimit } from '@/lib/rate-limit'
import { logAction } from '@/lib/audit'
import type { UserRole } from '@/types'

export const dynamic = 'force-dynamic'

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

export async function POST(request: NextRequest) {
  try {
    const existingSession = await getSession(request)
    if (existingSession) {
      return NextResponse.json(
        {
          success: false,
          code: 'ALREADY_AUTHENTICATED',
          error: `Already logged in as ${existingSession.username} (${existingSession.role}). Please logout first to switch account.`,
          data: {
            currentSession: {
              username: existingSession.username,
              role: existingSession.role,
            },
          },
        },
        { status: 409 }
      )
    }

    const body = await request.json()
    
    // Validate input
    const result = loginSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }
    
    const { username, password } = result.data
    
    // Check rate limiting (by username)
    const rateLimit = isRateLimited(`login:${username}`)
    if (rateLimit.limited) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Too many login attempts. Please try again later.',
          resetIn: rateLimit.resetIn,
        },
        { status: 429 }
      )
    }
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
    })
    
    if (!user) {
      recordFailedAttempt(`login:${username}`)
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }
    
    // Verify password
    const passwordValid = await verifyPassword(password, user.password_hash)
    
    if (!passwordValid) {
      recordFailedAttempt(`login:${username}`)
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }
    
    // Reset rate limit on successful login
    resetRateLimit(`login:${username}`)

    // Backward compatibility: convert legacy STAFF role into STUDENT in session.
    const role: UserRole =
      user.role === 'ADMIN' ? 'ADMIN' : user.role === 'STAFF' || user.role === 'STUDENT' ? 'STUDENT' : 'STUDENT'
    
    // Create session
    const session = {
      id: user.id,
      username: user.username,
      role,
    }
    
    const token = await createSessionToken(session)
    await setSessionCookie(token)
    
    // Set CSRF token
    const csrfToken = generateCsrfToken()
    await setCsrfCookie(csrfToken)
    
    // Log the login
    await logAction(user.id, 'LOGIN', 'USER', user.id)
    
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          role,
        },
        csrfToken,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
