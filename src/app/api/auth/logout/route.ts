import { NextResponse } from 'next/server'
import { clearSessionCookie, getSession } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const session = await getSession()
    
    if (session) {
      // Log the logout
      await logAction(session.id, 'LOGOUT', 'USER', session.id)
    }
    
    // Clear session cookie
    await clearSessionCookie()
    
    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
