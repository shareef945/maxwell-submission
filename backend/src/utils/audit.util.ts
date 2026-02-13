import { prisma } from '../config/database'
import { logger } from './logger.util'

interface AuditLogParams {
  userId: string
  action: string
  entity: string
  entityId: string
  oldValue?: any
  newValue?: any
  ipAddress?: string
  userAgent?: string
}

export const createAuditLog = async ({
  userId,
  action,
  entity,
  entityId,
  oldValue,
  newValue,
  ipAddress,
  userAgent
}: AuditLogParams): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : null,
        newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : null,
        ipAddress,
        userAgent
      }
    })
  } catch (error) {
    logger.error('Failed to create audit log:', error)
  }
}