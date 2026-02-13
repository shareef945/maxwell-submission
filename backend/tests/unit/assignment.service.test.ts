import { describe, expect, it, beforeEach, jest } from '@jest/globals'
import { assignmentService } from '../../src/services/assignment.service'
import { assignmentRepository } from '../../src/repositories/assignment.repository'
import { driverRepository } from '../../src/repositories/driver.repository'
import { vehicleRepository } from '../../src/repositories/vehicle.repository'
import { AppError } from '../../src/middleware/error.middleware'
import { DriverStatus, AssignmentStatus } from '@prisma/client'

jest.mock('../../src/repositories/assignment.repository')
jest.mock('../../src/repositories/driver.repository')
jest.mock('../../src/repositories/vehicle.repository')

const mockedAssignmentRepository = assignmentRepository as jest.Mocked<typeof assignmentRepository>
const mockedDriverRepository = driverRepository as jest.Mocked<typeof driverRepository>
const mockedVehicleRepository = vehicleRepository as jest.Mocked<typeof vehicleRepository>

describe('AssignmentService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createAssignment', () => {
    const validAssignmentData = {
      driverId: 'driver123',
      vehicleId: 'vehicle123'
    }
    const assignedBy = 'user123'

    it('should create assignment successfully', async () => {
      // Arrange - Match what driverRepository.findById() ACTUALLY returns
      const mockDriver = {
        id: 'driver123',
        fullName: 'John Doe',
        phoneNumber: '+254700123456',
        licenseNumber: 'DL-2024-00123',
        status: DriverStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        assignments: []
      }

      const mockVehicle = {
        id: 'vehicle123',
        registrationNumber: 'KCD 123A',
        make: 'Toyota',
        model: 'Hilux',
        year: 2023,
        createdAt: new Date(),
        updatedAt: new Date(),
        assignments: []
      }

      const mockAssignment = {
        id: 'assignment123',
        driverId: validAssignmentData.driverId,
        vehicleId: validAssignmentData.vehicleId,
        assignedAt: new Date(),
        assignedBy,
        status: AssignmentStatus.ACTIVE,
        unassignedAt: null,
        unassignedBy: null
      }

      mockedDriverRepository.findById.mockResolvedValue(mockDriver as any)
      mockedVehicleRepository.findById.mockResolvedValue(mockVehicle as any)
      mockedAssignmentRepository.isDriverAssigned.mockResolvedValue(false)
      mockedAssignmentRepository.isVehicleAssigned.mockResolvedValue(false)
      mockedAssignmentRepository.create.mockResolvedValue(mockAssignment as any)

      // Act
      const result = await assignmentService.createAssignment(validAssignmentData, assignedBy)

      // Assert
      expect(result.status).toBe(AssignmentStatus.ACTIVE)
      expect(mockedAssignmentRepository.create).toHaveBeenCalledWith(validAssignmentData, assignedBy)
    })

    it('should throw error if driver is inactive', async () => {
      // Arrange
      const mockDriver = {
        id: 'driver123',
        status: DriverStatus.SUSPENDED,
        assignments: []
      }

      mockedDriverRepository.findById.mockResolvedValue(mockDriver as any)

      // Act & Assert
      await expect(assignmentService.createAssignment(validAssignmentData, assignedBy))
        .rejects
        .toThrow(new AppError('Cannot assign vehicle to inactive or suspended driver', 400))
    })

    it('should throw error if driver not found', async () => {
      // Arrange
      mockedDriverRepository.findById.mockResolvedValue(null)

      // Act & Assert
      await expect(assignmentService.createAssignment(validAssignmentData, assignedBy))
        .rejects
        .toThrow(new AppError('Driver not found', 404))
    })

    it('should throw error if vehicle not found', async () => {
      // Arrange
      const mockDriver = {
        id: 'driver123',
        status: DriverStatus.ACTIVE,
        assignments: []
      }

      mockedDriverRepository.findById.mockResolvedValue(mockDriver as any)
      mockedVehicleRepository.findById.mockResolvedValue(null)

      // Act & Assert
      await expect(assignmentService.createAssignment(validAssignmentData, assignedBy))
        .rejects
        .toThrow(new AppError('Vehicle not found', 404))
    })

    it('should throw error if driver is already assigned', async () => {
      // Arrange
      const mockDriver = {
        id: 'driver123',
        status: DriverStatus.ACTIVE,
        assignments: []
      }

      const mockVehicle = {
        id: 'vehicle123',
        assignments: []
      }

      mockedDriverRepository.findById.mockResolvedValue(mockDriver as any)
      mockedVehicleRepository.findById.mockResolvedValue(mockVehicle as any)
      mockedAssignmentRepository.isDriverAssigned.mockResolvedValue(true)

      // Act & Assert
      await expect(assignmentService.createAssignment(validAssignmentData, assignedBy))
        .rejects
        .toThrow(new AppError('Driver is already assigned to a vehicle', 400))
    })

    it('should throw error if vehicle is already assigned', async () => {
      // Arrange
      const mockDriver = {
        id: 'driver123',
        status: DriverStatus.ACTIVE,
        assignments: []
      }

      const mockVehicle = {
        id: 'vehicle123',
        assignments: []
      }

      mockedDriverRepository.findById.mockResolvedValue(mockDriver as any)
      mockedVehicleRepository.findById.mockResolvedValue(mockVehicle as any)
      mockedAssignmentRepository.isDriverAssigned.mockResolvedValue(false)
      mockedAssignmentRepository.isVehicleAssigned.mockResolvedValue(true)

      // Act & Assert
      await expect(assignmentService.createAssignment(validAssignmentData, assignedBy))
        .rejects
        .toThrow(new AppError('Vehicle is already assigned to a driver', 400))
    })
  })

  describe('unassignVehicle', () => {
    it('should unassign vehicle successfully', async () => {
      // Arrange
      const assignmentId = 'assignment123'
      const unassignedBy = 'user123'
      
      const mockAssignment = {
        id: assignmentId,
        status: AssignmentStatus.ACTIVE
      }

      const mockUnassigned = {
        id: assignmentId,
        status: AssignmentStatus.ENDED,
        unassignedAt: new Date(),
        unassignedBy
      }

      mockedAssignmentRepository.findById.mockResolvedValue(mockAssignment as any)
      mockedAssignmentRepository.unassign.mockResolvedValue(mockUnassigned as any)

      // Act
      const result = await assignmentService.unassignVehicle(assignmentId, unassignedBy)

      // Assert
      expect(result.status).toBe(AssignmentStatus.ENDED)
      expect(mockedAssignmentRepository.unassign).toHaveBeenCalledWith(assignmentId, unassignedBy)
    })

    it('should throw error if assignment not found', async () => {
      // Arrange
      const assignmentId = 'assignment123'
      const unassignedBy = 'user123'
      
      mockedAssignmentRepository.findById.mockResolvedValue(null)

      // Act & Assert
      await expect(assignmentService.unassignVehicle(assignmentId, unassignedBy))
        .rejects
        .toThrow(new AppError('Assignment not found', 404))
    })

    it('should throw error if assignment is already ended', async () => {
      // Arrange
      const assignmentId = 'assignment123'
      const unassignedBy = 'user123'
      
      const mockAssignment = {
        id: assignmentId,
        status: AssignmentStatus.ENDED
      }

      mockedAssignmentRepository.findById.mockResolvedValue(mockAssignment as any)

      // Act & Assert
      await expect(assignmentService.unassignVehicle(assignmentId, unassignedBy))
        .rejects
        .toThrow(new AppError('Assignment is already ended', 400))
    })
  })
})