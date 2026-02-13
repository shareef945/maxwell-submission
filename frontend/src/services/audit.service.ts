import { apiClient } from './api-client'
import { AuditLog } from '@/types'

class AuditService {
  // Get all audit logs (admin only)
  async getAllAuditLogs(): Promise<AuditLog[]> {
    return apiClient.get<AuditLog[]>('/audit-logs')
  }

  // Get audit logs with filters
  async getAuditLogs(filters?: {
    entity?: string
    action?: string
    userId?: string
    startDate?: string
    endDate?: string
  }): Promise<AuditLog[]> {
    const params = new URLSearchParams()
    if (filters?.entity) params.append('entity', filters.entity)
    if (filters?.action) params.append('action', filters.action)
    if (filters?.userId) params.append('userId', filters.userId)
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)
    
    return apiClient.get<AuditLog[]>(`/audit-logs?${params.toString()}`)
  }

  // Get audit logs for specific entity
  async getEntityAuditLogs(entity: string, entityId: string): Promise<AuditLog[]> {
    return apiClient.get<AuditLog[]>(`/audit-logs/${entity}/${entityId}`)
  }
}

export const auditService = new AuditService()