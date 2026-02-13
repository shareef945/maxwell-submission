import { apiClient } from './api-client'
import { Assignment, CreateAssignmentDTO, AssignmentStats } from '@/types'

class AssignmentService {
  // Get all active assignments
  async getAllAssignments(): Promise<Assignment[]> {
    return apiClient.get<Assignment[]>('/assignments')
  }

  // Get all assignments including history
  async getAllAssignmentsWithHistory(): Promise<Assignment[]> {
    return apiClient.get<Assignment[]>('/assignments?history=true')
  }

  // Get single assignment by ID
  async getAssignmentById(id: string): Promise<Assignment> {
    return apiClient.get<Assignment>(`/assignments/${id}`)
  }

  // Create new assignment
  async createAssignment(data: CreateAssignmentDTO): Promise<Assignment> {
    return apiClient.post<Assignment>('/assignments', data)
  }

  // Unassign vehicle - THIS MUST BE DELETE
  async unassignVehicle(id: string): Promise<void> {
    return apiClient.delete(`/assignments/${id}`)
  }

  // Get assignment by driver ID
  async getDriverAssignment(driverId: string): Promise<Assignment> {
    return apiClient.get<Assignment>(`/assignments/driver/${driverId}`)
  }

  // Get assignment by vehicle ID
  async getVehicleAssignment(vehicleId: string): Promise<Assignment> {
    return apiClient.get<Assignment>(`/assignments/vehicle/${vehicleId}`)
  }

  // Get assignment stats
  async getAssignmentStats(): Promise<AssignmentStats> {
    return apiClient.get<AssignmentStats>('/assignments/stats')
  }

  // Get driver assignment history
  async getDriverHistory(driverId: string): Promise<Assignment[]> {
    return apiClient.get<Assignment[]>(`/assignments/driver/${driverId}/history`)
  }

  // Get vehicle assignment history
  async getVehicleHistory(vehicleId: string): Promise<Assignment[]> {
    return apiClient.get<Assignment[]>(`/assignments/vehicle/${vehicleId}/history`)
  }
}

export const assignmentService = new AssignmentService()