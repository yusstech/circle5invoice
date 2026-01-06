import { prisma } from '@/lib/db'
import { AuditAction } from '@prisma/client'

interface LogAuditParams {
  entity: string
  entityId: string
  action: AuditAction
  changes?: any
  userId?: string
  ipAddress?: string
  userAgent?: string
  invoiceId?: string
}

export async function logAudit(params: LogAuditParams) {
  try {
    await prisma.auditLog.create({
      data: {
        entity: params.entity,
        entityId: params.entityId,
        action: params.action,
        changes: params.changes || null,
        userId: params.userId || null,
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
        invoiceId: params.invoiceId || null,
      },
    })
  } catch (error) {
    console.error('Failed to log audit entry:', error)
    // Don't throw - audit logging failures shouldn't break the main flow
  }
}

export function getClientIp(request: Request): string | undefined {
  return request.headers.get('x-forwarded-for')?.split(',')[0] ||
         request.headers.get('x-real-ip') ||
         undefined
}

export function getUserAgent(request: Request): string | undefined {
  return request.headers.get('user-agent') || undefined
}
