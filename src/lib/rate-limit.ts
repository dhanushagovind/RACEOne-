/**
 * Simple in-memory rate limiter for login attempts
 * For production, consider using Redis or database-backed rate limiting
 */

interface RateLimitEntry {
  attempts: number
  firstAttempt: number
  blocked: boolean
}

const RATE_LIMIT_WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES || '15') * 60 * 1000 // 15 minutes
const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX_ATTEMPTS || '5') // 5 attempts

// In-memory store for rate limiting
// Key: IP address or username
const rateLimitStore = new Map<string, RateLimitEntry>()

/**
 * Check if a key is rate limited
 */
export function isRateLimited(key: string): { limited: boolean; remaining: number; resetIn: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(key)
  
  if (!entry) {
    return { limited: false, remaining: RATE_LIMIT_MAX, resetIn: 0 }
  }
  
  // Check if window has expired
  if (now - entry.firstAttempt > RATE_LIMIT_WINDOW) {
    // Reset the counter
    rateLimitStore.delete(key)
    return { limited: false, remaining: RATE_LIMIT_MAX, resetIn: 0 }
  }
  
  const remaining = Math.max(0, RATE_LIMIT_MAX - entry.attempts)
  const resetIn = RATE_LIMIT_WINDOW - (now - entry.firstAttempt)
  
  if (entry.blocked || entry.attempts >= RATE_LIMIT_MAX) {
    return { limited: true, remaining: 0, resetIn }
  }
  
  return { limited: false, remaining, resetIn }
}

/**
 * Record a failed attempt
 */
export function recordFailedAttempt(key: string): void {
  const now = Date.now()
  const entry = rateLimitStore.get(key)
  
  if (!entry) {
    rateLimitStore.set(key, {
      attempts: 1,
      firstAttempt: now,
      blocked: false,
    })
  } else {
    // Check if window has expired
    if (now - entry.firstAttempt > RATE_LIMIT_WINDOW) {
      rateLimitStore.set(key, {
        attempts: 1,
        firstAttempt: now,
        blocked: false,
      })
    } else {
      entry.attempts++
      if (entry.attempts >= RATE_LIMIT_MAX) {
        entry.blocked = true
      }
      rateLimitStore.set(key, entry)
    }
  }
}

/**
 * Reset rate limit for a key (on successful login)
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key)
}

/**
 * Get rate limit info for display
 */
export function getRateLimitInfo(key: string): { attempts: number; maxAttempts: number; resetIn: number } {
  const entry = rateLimitStore.get(key)
  
  if (!entry) {
    return { attempts: 0, maxAttempts: RATE_LIMIT_MAX, resetIn: 0 }
  }
  
  const now = Date.now()
  const resetIn = Math.max(0, RATE_LIMIT_WINDOW - (now - entry.firstAttempt))
  
  return {
    attempts: entry.attempts,
    maxAttempts: RATE_LIMIT_MAX,
    resetIn,
  }
}

/**
 * Clean up expired entries (call periodically)
 */
export function cleanupRateLimitStore(): void {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now - entry.firstAttempt > RATE_LIMIT_WINDOW) {
      rateLimitStore.delete(key)
    }
  }
}

// Clean up every 5 minutes
setInterval(cleanupRateLimitStore, 5 * 60 * 1000)
