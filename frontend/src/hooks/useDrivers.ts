import { useState, useEffect, useCallback } from 'react'
import { Driver, CreateDriverDTO, UpdateDriverDTO } from '@/types'
import { driverService } from '@/services/driver.service'
import toast from 'react-hot-toast'

export const useDrivers = () => {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDrivers = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await driverService.getAllDrivers()
      setDrivers(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch drivers')
      toast.error('Failed to fetch drivers')
    } finally {
      setLoading(false)
    }
  }, [])

  // Listen for assignment changes
  useEffect(() => {
    const handleAssignmentChange = () => {
      fetchDrivers()
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('assignment-changed', handleAssignmentChange)
      return () => window.removeEventListener('assignment-changed', handleAssignmentChange)
    }
  }, [fetchDrivers])

  const createDriver = useCallback(async (data: CreateDriverDTO) => {
    try {
      setLoading(true)
      setError(null)
      const newDriver = await driverService.createDriver(data)
      setDrivers(prev => [newDriver, ...prev])
      toast.success('Driver created successfully')
      return newDriver
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to create driver'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateDriver = useCallback(async (id: string, data: UpdateDriverDTO) => {
    try {
      setLoading(true)
      setError(null)
      const updatedDriver = await driverService.updateDriver(id, data)
      setDrivers(prev => prev.map(d => d.id === id ? updatedDriver : d))
      toast.success('Driver updated successfully')
      return updatedDriver
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to update driver'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deactivateDriver = useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)
      const deactivatedDriver = await driverService.deactivateDriver(id)
      setDrivers(prev => prev.map(d => d.id === id ? deactivatedDriver : d))
      toast.success('Driver deactivated successfully')
      return deactivatedDriver
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to deactivate driver'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDrivers()
  }, [fetchDrivers])

  return {
    drivers,
    loading,
    error,
    fetchDrivers,
    createDriver,
    updateDriver,
    deactivateDriver
  }
}