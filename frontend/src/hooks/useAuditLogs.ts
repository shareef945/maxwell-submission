import { useState, useEffect, useCallback } from 'react'
import { AuditLog, AuditAction, AuditEntity } from '@/types'
import { auditService } from '@/services/audit.service'
import toast from 'react-hot-toast'

export const useAuditLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    entity: '',
    action: '',
    startDate: '',
    endDate: ''
  })

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await auditService.getAuditLogs({
        entity: filters.entity || undefined,
        action: filters.action || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined
      })
      setLogs(data)
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error('Admin access required')
      } else {
        setError(err.response?.data?.message || 'Failed to fetch audit logs')
        toast.error('Failed to fetch audit logs')
      }
    } finally {
      setLoading(false)
    }
  }, [filters])

  const getEntityLogs = async (entity: string, entityId: string) => {
    try {
      setLoading(true)
      const data = await auditService.getEntityAuditLogs(entity, entityId)
      return data
    } catch (err: any) {
      toast.error('Failed to fetch entity history')
      return []
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setFilters({
      entity: '',
      action: '',
      startDate: '',
      endDate: ''
    })
  }

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  return {
    logs,
    loading,
    error,
    filters,
    setFilters,
    clearFilters,
    fetchLogs,
    getEntityLogs
  }
}