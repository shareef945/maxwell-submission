import { AppError } from '../middleware/error.middleware'
import { assignmentRepository } from '../repositories/assignment.repository'
import { driverRepository } from '../repositories/driver.repository'
import { vehicleRepository } from '../repositories/vehicle.repository'
import { CreateAssignmentDTO } from '../types'
import { DriverStatus } from '@prisma/client'

export class AssignmentService {
  // Assign vehicle to driver
  async createAssignment(data: CreateAssignmentDTO, assignedBy: string) {
    // Check if driver exists and is active
    const driver = await driverRepository.findById(data.driverId)
    if (!driver) {
      throw new AppError('Driver not found', 404)
    }
    if (driver.status !== DriverStatus.ACTIVE) {
      throw new AppError('Cannot assign vehicle to inactive or suspended driver', 400)
    }

    // Check if vehicle exists
    const vehicle = await vehicleRepository.findById(data.vehicleId)
    if (!vehicle) {
      throw new AppError('Vehicle not found', 404)
    }

    // Check if driver is already assigned
    const isDriverAssigned = await assignmentRepository.isDriverAssigned(data.driverId)
    if (isDriverAssigned) {
      throw new AppError('Driver is already assigned to a vehicle', 400)
    }

    // Check if vehicle is already assigned
    const isVehicleAssigned = await assignmentRepository.isVehicleAssigned(data.vehicleId)
    if (isVehicleAssigned) {
      throw new AppError('Vehicle is already assigned to a driver', 400)
    }

    // Create assignment
    return assignmentRepository.create(data, assignedBy)
  }

  // Get all active assignments
  async getAllActiveAssignments() {
    return assignmentRepository.findAllActive()
  }

  // Get all assignments with history
  async getAllAssignmentsWithHistory() {
    return assignmentRepository.findAllWithHistory()
  }

  // Get single assignment
  async getAssignmentById(id: string) {
    const assignment = await assignmentRepository.findById(id)
    if (!assignment) {
      throw new AppError('Assignment not found', 404)
    }
    return assignment
  }

  // Unassign vehicle
  async unassignVehicle(id: string, unassignedBy: string) {
    const assignment = await assignmentRepository.findById(id)
    if (!assignment) {
      throw new AppError('Assignment not found', 404)
    }
    if (assignment.status !== 'ACTIVE') {
      throw new AppError('Assignment is already ended', 400)
    }

    return assignmentRepository.unassign(id, unassignedBy)
  }

  // Get assignment by driver
  async getAssignmentByDriver(driverId: string) {
    const assignment = await assignmentRepository.findByDriverId(driverId)
    if (!assignment) {
      throw new AppError('No active assignment found for this driver', 404)
    }
    return assignment
  }

  // Get assignment by vehicle
  async getAssignmentByVehicle(vehicleId: string) {
    const assignment = await assignmentRepository.findByVehicleId(vehicleId)
    if (!assignment) {
      throw new AppError('No active assignment found for this vehicle', 404)
    }
    return assignment
  }

  // Get assignment stats
  async getAssignmentStats() {
    const activeAssignments = await assignmentRepository.countActive()
    return { activeAssignments }
  }

  // Check if driver is assigned
  async isDriverAssigned(driverId: string): Promise<boolean> {
    return assignmentRepository.isDriverAssigned(driverId)
  }

  // Check if vehicle is assigned
  async isVehicleAssigned(vehicleId: string): Promise<boolean> {
    return assignmentRepository.isVehicleAssigned(vehicleId)
  }

  // Get driver assignment history
  async getDriverHistory(driverId: string) {
    return assignmentRepository.getDriverHistory(driverId)
  }

  // Get vehicle assignment history
  async getVehicleHistory(vehicleId: string) {
    return assignmentRepository.getVehicleHistory(vehicleId)
  }
}

export const assignmentService = new AssignmentService()