import { useState, useEffect } from 'react'
import { DashboardStats, Assignment } from '@/types'
import { driverService } from '@/services/driver.service'
import { vehicleService } from '@/services/vehicle.service'
import { assignmentService } from '@/services/assignment.service'
import { EVENTS } from './useEventSync'
import toast from 'react-hot-toast'

export const useDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalDrivers: 0,
    activeDrivers: 0,
    totalVehicles: 0,
    assignedVehicles: 0,
    availableVehicles: 0,
    activeAssignments: 0,
  })
  const [recentAssignments, setRecentAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [drivers, vehicles, assignments, vehicleStats, assignmentStats] = await Promise.all([
        driverService.getAllDrivers(),
        vehicleService.getAllVehicles(),
        assignmentService.getAllAssignments(),
        vehicleService.getVehicleStats(),
        assignmentService.getAssignmentStats(),
      ])

      const activeDrivers = drivers.filter(d => d.status === 'ACTIVE' && !d.deletedAt).length

      setStats({
        totalDrivers: drivers.length,
        activeDrivers,
        totalVehicles: vehicles.length,
        assignedVehicles: vehicleStats.assignedVehicles,
        availableVehicles: vehicleStats.availableVehicles,
        activeAssignments: assignmentStats.activeAssignments,
      })

      setRecentAssignments(assignments.slice(0, 5))
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data')
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // 🔥 Listen for all relevant events
  useEffect(() => {
    fetchDashboardData()
    
    const handleDataChange = () => {
      fetchDashboardData()
    }

    window.addEventListener(EVENTS.ASSIGNMENT_CHANGED, handleDataChange)
    window.addEventListener(EVENTS.DRIVER_UPDATED, handleDataChange)
    window.addEventListener(EVENTS.VEHICLE_UPDATED, handleDataChange)
    
    return () => {
      window.removeEventListener(EVENTS.ASSIGNMENT_CHANGED, handleDataChange)
      window.removeEventListener(EVENTS.DRIVER_UPDATED, handleDataChange)
      window.removeEventListener(EVENTS.VEHICLE_UPDATED, handleDataChange)
    }
  }, [])

  return {
    stats,
    recentAssignments,
    loading,
    error,
    refresh: fetchDashboardData,
  }
}