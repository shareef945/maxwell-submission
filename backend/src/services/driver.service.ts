import { AppError } from '../middleware/error.middleware'
import { driverRepository } from '../repositories/driver.repository'
import { assignmentRepository } from '../repositories/assignment.repository'
import { CreateDriverDTO, UpdateDriverDTO } from '../types'

export class DriverService {
  async createDriver(data: CreateDriverDTO) {
    // Check for duplicate phone number
    const existingPhone = await driverRepository.findByPhoneNumber(data.phoneNumber)
    if (existingPhone) {
      throw new AppError('Phone number already exists', 409)
    }

    // Check for duplicate license number
    const existingLicense = await driverRepository.findByLicenseNumber(data.licenseNumber)
    if (existingLicense) {
      throw new AppError('License number already exists', 409)
    }

    return driverRepository.create(data)
  }

  async getAllDrivers() {
    return driverRepository.findAll()
  }

  async getDriverById(id: string) {
    const driver = await driverRepository.findById(id)
    if (!driver) {
      throw new AppError('Driver not found', 404)
    }
    return driver
  }

  async updateDriver(id: string, data: UpdateDriverDTO) {
    const driver = await driverRepository.findById(id)
    if (!driver) {
      throw new AppError('Driver not found', 404)
    }

    if (data.phoneNumber && data.phoneNumber !== driver.phoneNumber) {
      const existing = await driverRepository.findByPhoneNumber(data.phoneNumber)
      if (existing) {
        throw new AppError('Phone number already exists', 409)
      }
    }

    if (data.licenseNumber && data.licenseNumber !== driver.licenseNumber) {
      const existing = await driverRepository.findByLicenseNumber(data.licenseNumber)
      if (existing) {
        throw new AppError('License number already exists', 409)
      }
    }

    return driverRepository.update(id, data)
  }

  async deactivateDriver(id: string) {
    const driver = await driverRepository.findById(id)
    if (!driver) {
      throw new AppError('Driver not found', 404)
    }

    const assignment = await assignmentRepository.findByDriverId(id)
    if (assignment) {
      throw new AppError('Cannot deactivate driver with active assignment', 400)
    }

    return driverRepository.softDelete(id)
  }

  async restoreDriver(id: string) {
    const driver = await driverRepository.findById(id, true)
    if (!driver) {
      throw new AppError('Driver not found', 404)
    }

    return driverRepository.restore(id)
  }

  async getDriverStats() {
    const total = await driverRepository.countActive()
    return { totalActiveDrivers: total }
  }
}

export const driverService = new DriverService()