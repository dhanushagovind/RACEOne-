/**
 * Optional AES-GCM encryption for coupon codes at rest
 * 
 * TRADEOFFS:
 * - Pros: Coupon codes are encrypted in database, protects against DB breaches
 * - Cons: Cannot search by coupon code directly (requires full table scan + decrypt)
 *         Slight performance overhead for encrypt/decrypt operations
 *         Requires secure key management
 * 
 * For search capability with encryption:
 * - Option 1: Store hash of coupon for lookup (slower but functional)
 * - Option 2: Use searchable encryption (complex)
 * - Option 3: Decrypt all and filter in memory (only for small datasets)
 */

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY
const ENCRYPT_COUPONS = process.env.ENCRYPT_COUPONS === 'true'

/**
 * Get encryption key from environment
 */
function getKey(): Uint8Array<ArrayBuffer> {
  if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY not configured')
  }
  
  // Decode base64 key
  const keyData = Buffer.from(ENCRYPTION_KEY, 'base64')
  
  if (keyData.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be 32 bytes (256 bits)')
  }

  // Copy into a plain Uint8Array backed by ArrayBuffer for WebCrypto compatibility
  const keyBytes = new Uint8Array(32)
  keyBytes.set(keyData)
  return keyBytes
}

/**
 * Encrypt a coupon code using AES-GCM
 */
export async function encryptCoupon(couponCode: string): Promise<string> {
  if (!ENCRYPT_COUPONS) {
    return couponCode
  }
  
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      getKey().buffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    )
    
    // Generate random IV (12 bytes for GCM)
    const iv = crypto.getRandomValues(new Uint8Array(12))
    
    // Encrypt
    const encoder = new TextEncoder()
    const data = encoder.encode(couponCode)
    
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    )
    
    // Combine IV + ciphertext and encode as base64
    const combined = new Uint8Array(iv.length + encrypted.byteLength)
    combined.set(iv)
    combined.set(new Uint8Array(encrypted), iv.length)
    
    return Buffer.from(combined).toString('base64')
  } catch (error) {
    console.error('Encryption failed:', error)
    throw new Error('Failed to encrypt coupon code')
  }
}

/**
 * Decrypt a coupon code
 */
export async function decryptCoupon(encryptedData: string): Promise<string> {
  if (!ENCRYPT_COUPONS) {
    return encryptedData
  }
  
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      getKey().buffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    )
    
    // Decode base64 and extract IV
    const combined = Buffer.from(encryptedData, 'base64')
    const iv = new Uint8Array(12)
    iv.set(combined.subarray(0, 12))

    const ciphertext = new Uint8Array(combined.length - 12)
    ciphertext.set(combined.subarray(12))
    
    // Decrypt
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    )
    
    const decoder = new TextDecoder()
    return decoder.decode(decrypted)
  } catch (error) {
    console.error('Decryption failed:', error)
    throw new Error('Failed to decrypt coupon code')
  }
}

/**
 * Create a searchable hash of coupon code (for lookup when encrypted)
 * Uses simple SHA-256 hash - not for security, just for searchability
 */
export async function hashCouponForSearch(couponCode: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(couponCode.toLowerCase().trim())
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Buffer.from(hashBuffer).toString('hex')
}

/**
 * Check if encryption is enabled
 */
export function isEncryptionEnabled(): boolean {
  return ENCRYPT_COUPONS
}

/**
 * Generate a new encryption key
 * Run this once and store the result in ENCRYPTION_KEY
 */
export function generateEncryptionKey(): string {
  const key = crypto.getRandomValues(new Uint8Array(32))
  return Buffer.from(key).toString('base64')
}
