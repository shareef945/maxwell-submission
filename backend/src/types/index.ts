// ==================== IMPORT PRISMA ENUMS ====================
import { Role, DriverStatus, AssignmentStatus } from '@prisma/client'

// ==================== ENTITIES ====================

export interface User {
  id: string
  email: string
  name: string
  role: Role  // Prisma enum
  createdAt: Date
  updatedAt: Date
  deletedAt?: Date | null
}

export interface Driver {
  id: string
  fullName: string
  phoneNumber: string
  licenseNumber: string
  status: DriverStatus  // Prisma enum
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
  assignments?: Assignment[]
}

export interface Vehicle {
  id: string
  registrationNumber: string
  make?: string | null
  model?: string | null
  year?: number | null
  createdAt: Date
  updatedAt: Date
  assignments?: Assignment[]
}

export interface Assignment {
  id: string
  driverId: string
  vehicleId: string
  assignedAt: Date
  assignedBy: string
  status: AssignmentStatus  // Prisma enum
  unassignedAt: Date | null
  unassignedBy: string | null
  driver?: Driver
  vehicle?: Vehicle
  assigner?: User
  unassigner?: User
}

// ==================== DTOs ====================

export interface LoginDTO {
  email: string
  password: string
}

export interface RegisterDTO {
  email: string
  password: string
  name: string
  role?: Role  // Prisma enum
}

export interface AuthResponse {
  user: Omit<User, 'password'>
  accessToken: string
  refreshToken: string
}

export interface CreateDriverDTO {
  fullName: string
  phoneNumber: string
  licenseNumber: string
  status?: DriverStatus  // Prisma enum
}

export interface UpdateDriverDTO {
  fullName?: string
  phoneNumber?: string
  licenseNumber?: string
  status?: DriverStatus  // Prisma enum
}

export interface CreateVehicleDTO {
  registrationNumber: string
  make?: string
  model?: string
  year?: number
}

export interface UpdateVehicleDTO {
  registrationNumber?: string
  make?: string
  model?: string
  year?: number
}

export interface CreateAssignmentDTO {
  driverId: string
  vehicleId: string
}

// ==================== API RESPONSES ====================

export interface ApiResponse<T = any> {
  success: boolean
  statusCode: number
  message: string
  data?: T
  errors?: any[]
  timestamp: string
  path?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

// ==================== REQUEST CONTEXT ====================

export interface RequestUser {
  id: string
  email: string
  role: Role  // Prisma enum
}

export { Role, DriverStatus, AssignmentStatus }
