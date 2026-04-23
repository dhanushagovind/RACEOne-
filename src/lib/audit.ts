import prisma from './db'

/**
 * Log an action to the audit log
 * Note: Never log sensitive data like coupon codes in plain text
 */
export async function logAction(
  userId: number | null,
  action: string,
  entityType: string,
  entityId?: number,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    // Sanitize metadata to ensure no sensitive data is logged
    const sanitizedMetadata = metadata ? sanitizeMetadata(metadata) : null
    
    await prisma.auditLog.create({
      data: {
        user_id: userId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        metadata_json: sanitizedMetadata ? JSON.stringify(sanitizedMetadata) : null,
      }
    })
  } catch (error) {
    // Log to console but don't throw - audit logging should not break functionality
    console.error('Failed to create audit log:', error)
  }
}

/**
 * Sanitize metadata to remove sensitive fields
 */
function sanitizeMetadata(metadata: Record<string, unknown>): Record<string, unknown> {
  const sensitiveFields = ['password', 'password_hash', 'coupon_code', 'coupon', 'token', 'secret']
  const sanitized: Record<string, unknown> = {}
  
  for (const [key, value] of Object.entries(metadata)) {
    // Skip sensitive fields
    if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
      sanitized[key] = '[REDACTED]'
    } else if (typeof value === 'object' && value !== null) {
      // Recursively sanitize nested objects
      sanitized[key] = sanitizeMetadata(value as Record<string, unknown>)
    } else {
      sanitized[key] = value
    }
  }
  
  return sanitized
}

/**
 * Get recent audit logs
 */
export async function getAuditLogs(
  limit: number = 100,
  offset: number = 0
) {
  return prisma.auditLog.findMany({
    include: {
      user: {
        select: {
          id: true,
          username: true,
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    },
    take: limit,
    skip: offset,
  })
}

/**
 * Get audit logs for a specific entity
 */
export async function getEntityAuditLogs(
  entityType: string,
  entityId: number
) {
  return prisma.auditLog.findMany({
    where: {
      entity_type: entityType,
      entity_id: entityId,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    },
  })
}
