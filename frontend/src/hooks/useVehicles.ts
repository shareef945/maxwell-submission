import { useState, useEffect, useCallback } from 'react'
import { Vehicle, CreateVehicleDTO, UpdateVehicleDTO } from '@/types'
import { vehicleService } from '@/services/vehicle.service'
import toast from 'react-hot-toast'

export const useVehicles = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await vehicleService.getAllVehicles()
      setVehicles(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch vehicles')
      toast.error('Failed to fetch vehicles')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAvailableVehicles = useCallback(async () => {
    try {
      const data = await vehicleService.getAvailableVehicles()
      setAvailableVehicles(data)
      return data
    } catch (err: any) {
      console.error('Failed to fetch available vehicles:', err)
      return []
    }
  }, [])

  // Listen for assignment changes
  useEffect(() => {
    const handleAssignmentChange = () => {
      fetchVehicles()
      fetchAvailableVehicles()
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('assignment-changed', handleAssignmentChange)
      return () => window.removeEventListener('assignment-changed', handleAssignmentChange)
    }
  }, [fetchVehicles, fetchAvailableVehicles])

  const createVehicle = useCallback(async (data: CreateVehicleDTO) => {
    try {
      setLoading(true)
      setError(null)
      const newVehicle = await vehicleService.createVehicle(data)
      setVehicles(prev => [newVehicle, ...prev])
      toast.success('Vehicle created successfully')
      return newVehicle
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to create vehicle'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateVehicle = useCallback(async (id: string, data: UpdateVehicleDTO) => {
    try {
      setLoading(true)
      setError(null)
      const updatedVehicle = await vehicleService.updateVehicle(id, data)
      setVehicles(prev => prev.map(v => v.id === id ? updatedVehicle : v))
      toast.success('Vehicle updated successfully')
      return updatedVehicle
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to update vehicle'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteVehicle = useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)
      await vehicleService.deleteVehicle(id)
      setVehicles(prev => prev.filter(v => v.id !== id))
      toast.success('Vehicle deleted successfully')
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to delete vehicle'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVehicles()
    fetchAvailableVehicles()
  }, [fetchVehicles, fetchAvailableVehicles])

  return {
    vehicles,
    availableVehicles,
    loading,
    error,
    fetchVehicles,
    fetchAvailableVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle
  }
}