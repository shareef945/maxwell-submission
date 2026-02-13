import { AppError } from '../middleware/error.middleware'
import { vehicleRepository } from '../repositories/vehicle.repository'
import { assignmentRepository } from '../repositories/assignment.repository'
import { CreateVehicleDTO, UpdateVehicleDTO } from '../types'

export class VehicleService {
  async createVehicle(data: CreateVehicleDTO) {
    const existing = await vehicleRepository.findByRegistrationNumber(data.registrationNumber)
    if (existing) {
      throw new AppError('Registration number already exists', 409)
    }
    return vehicleRepository.create(data)
  }

  async getAllVehicles() {
    return vehicleRepository.findAll()
  }

  async getVehicleById(id: string) {
    const vehicle = await vehicleRepository.findById(id)
    if (!vehicle) {
      throw new AppError('Vehicle not found', 404)
    }
    return vehicle
  }

  async updateVehicle(id: string, data: UpdateVehicleDTO) {
    const vehicle = await vehicleRepository.findById(id)
    if (!vehicle) {
      throw new AppError('Vehicle not found', 404)
    }

    if (data.registrationNumber && data.registrationNumber !== vehicle.registrationNumber) {
      const existing = await vehicleRepository.findByRegistrationNumber(data.registrationNumber)
      if (existing) {
        throw new AppError('Registration number already exists', 409)
      }
    }

    return vehicleRepository.update(id, data)
  }

  async deleteVehicle(id: string) {
    const vehicle = await vehicleRepository.findById(id)
    if (!vehicle) {
      throw new AppError('Vehicle not found', 404)
    }

    const assignment = await assignmentRepository.findByVehicleId(id)
    if (assignment) {
      throw new AppError('Cannot delete vehicle with active assignment', 400)
    }

    return vehicleRepository.delete(id)
  }

  async getAvailableVehicles() {
    return vehicleRepository.findAvailable()
  }

  async getVehicleStats() {
    const [total, assigned] = await Promise.all([
      vehicleRepository.countTotal(),
      vehicleRepository.countAssigned()
    ])
    
    return {
      totalVehicles: total,
      assignedVehicles: assigned,
      availableVehicles: total - assigned
    }
  }
}

export const vehicleService = new VehicleService()
