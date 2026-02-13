import { describe, expect, it, beforeEach, jest } from '@jest/globals'
import { driverService } from '../../src/services/driver.service'
import { driverRepository } from '../../src/repositories/driver.repository'
import { assignmentRepository } from '../../src/repositories/assignment.repository'
import { AppError } from '../../src/middleware/error.middleware'
import { DriverStatus } from '@prisma/client'

// Mock repositories
jest.mock('../../src/repositories/driver.repository')
jest.mock('../../src/repositories/assignment.repository')

const mockedDriverRepository = driverRepository as jest.Mocked<typeof driverRepository>
const mockedAssignmentRepository = assignmentRepository as jest.Mocked<typeof assignmentRepository>

describe('DriverService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createDriver', () => {
    const validDriverData = {
      fullName: 'John Doe',
      phoneNumber: '+254700123456',
      licenseNumber: 'DL-2024-00123'
    }

    it('should create a driver successfully', async () => {
      // ✅ Use 'any' to bypass type conflicts
      const mockDriver = {
        id: '123',
        fullName: validDriverData.fullName,
        phoneNumber: validDriverData.phoneNumber,
        licenseNumber: validDriverData.licenseNumber,
        status: DriverStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        assignments: []
      } as any  // ✅ Cast to any

      mockedDriverRepository.findByPhoneNumber.mockResolvedValue(null)
      mockedDriverRepository.findByLicenseNumber.mockResolvedValue(null)
      mockedDriverRepository.create.mockResolvedValue(mockDriver)

      const result = await driverService.createDriver(validDriverData)

      expect(result.fullName).toBe('John Doe')
      expect(mockedDriverRepository.create).toHaveBeenCalledWith(validDriverData)
    })

    it('should throw error if phone number already exists', async () => {
      const existingDriver = {
        id: 'existing',
        phoneNumber: validDriverData.phoneNumber,
        status: DriverStatus.ACTIVE
      } as any

      mockedDriverRepository.findByPhoneNumber.mockResolvedValue(existingDriver)

      await expect(driverService.createDriver(validDriverData))
        .rejects
        .toThrow(new AppError('Phone number already exists', 409))
    })

    it('should throw error if license number already exists', async () => {
      mockedDriverRepository.findByPhoneNumber.mockResolvedValue(null)
      
      const existingDriver = {
        id: 'existing',
        licenseNumber: validDriverData.licenseNumber,
        status: DriverStatus.ACTIVE
      } as any
      
      mockedDriverRepository.findByLicenseNumber.mockResolvedValue(existingDriver)

      await expect(driverService.createDriver(validDriverData))
        .rejects
        .toThrow(new AppError('License number already exists', 409))
    })
  })

  describe('deactivateDriver', () => {
    it('should deactivate driver with no active assignment', async () => {
      const driverId = '123'
      
      const activeDriver = {
        id: driverId,
        status: DriverStatus.ACTIVE,
        assignments: []
      } as any

      const deactivatedDriver = {
        id: driverId,
        status: DriverStatus.INACTIVE,
        deletedAt: new Date(),
        assignments: []
      } as any

      mockedDriverRepository.findById.mockResolvedValue(activeDriver)
      mockedAssignmentRepository.findByDriverId.mockResolvedValue(null)
      mockedDriverRepository.softDelete.mockResolvedValue(deactivatedDriver)

      const result = await driverService.deactivateDriver(driverId)

      expect(result.status).toBe(DriverStatus.INACTIVE)
      expect(mockedDriverRepository.softDelete).toHaveBeenCalledWith(driverId)
    })

    it('should throw error if driver has active assignment', async () => {
      const driverId = '123'
      
      const activeDriver = {
        id: driverId,
        status: DriverStatus.ACTIVE,
        assignments: []
      } as any

      mockedDriverRepository.findById.mockResolvedValue(activeDriver)
      mockedAssignmentRepository.findByDriverId.mockResolvedValue({ id: 'assignment123' } as any)

      await expect(driverService.deactivateDriver(driverId))
        .rejects
        .toThrow(new AppError('Cannot deactivate driver with active assignment', 400))
    })

    it('should throw error if driver not found', async () => {
      const driverId = '123'
      mockedDriverRepository.findById.mockResolvedValue(null)

      await expect(driverService.deactivateDriver(driverId))
        .rejects
        .toThrow(new AppError('Driver not found', 404))
    })
  })
})