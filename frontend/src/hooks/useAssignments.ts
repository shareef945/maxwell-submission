import { useState, useEffect, useCallback } from 'react'
import { Assignment, CreateAssignmentDTO } from '@/types'
import { assignmentService } from '@/services/assignment.service'
import toast from 'react-hot-toast'

export const useAssignments = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch all active assignments
  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await assignmentService.getAllAssignments()
      setAssignments(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch assignments')
    } finally {
      setLoading(false)
    }
  }, [])

  // Create new assignment
  const createAssignment = useCallback(async (data: CreateAssignmentDTO) => {
    try {
      setLoading(true)
      setError(null)
      const newAssignment = await assignmentService.createAssignment(data)
      
      // Update local state
      setAssignments(prev => [newAssignment, ...prev])
      
      // Emit event for other components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('assignment-changed', { 
          detail: { type: 'assign', data: newAssignment }
        }))
      }
      
      toast.success('Vehicle assigned successfully')
      return newAssignment
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to assign vehicle'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Unassign vehicle - THIS MUST AWAIT THE API CALL
  const unassignVehicle = useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)
      
      // WAIT for API call to complete
      await assignmentService.unassignVehicle(id)
      
      
      // Only update state AFTER successful API call
      setAssignments(prev => prev.filter(a => a.id !== id))
      
      // Emit event for other components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('assignment-changed', { 
          detail: { type: 'unassign', assignmentId: id }
        }))
      }
      
      toast.success('Vehicle unassigned successfully')
    } catch (err: any) {
      console.error('🔴 Unassign failed:', err)
      const message = err.response?.data?.message || 'Failed to unassign vehicle'
      setError(message)
      toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Get active assignment IDs Set (for checking assigned status)
  const getActiveAssignedDriverIds = useCallback((): Set<string> => {
    return new Set(
      assignments
        .filter(a => a.status === 'ACTIVE')
        .map(a => a.driverId)
    )
  }, [assignments])

  const getActiveAssignedVehicleIds = useCallback((): Set<string> => {
    return new Set(
      assignments
        .filter(a => a.status === 'ACTIVE')
        .map(a => a.vehicleId)
    )
  }, [assignments])

  // Initial fetch
  useEffect(() => {
    fetchAssignments()
  }, [fetchAssignments])

  // Listen for assignment changes
  useEffect(() => {
    const handleAssignmentChange = () => {
      fetchAssignments()
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('assignment-changed', handleAssignmentChange)
      return () => window.removeEventListener('assignment-changed', handleAssignmentChange)
    }
  }, [fetchAssignments])

  return {
    assignments,
    loading,
    error,
    fetchAssignments,
    createAssignment,
    unassignVehicle,
    getActiveAssignedDriverIds,
    getActiveAssignedVehicleIds
  }
}