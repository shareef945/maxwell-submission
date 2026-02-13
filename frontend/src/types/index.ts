// ==================== ENTITIES ====================

export interface User {
  id: string
  email: string
  name: string
  role: Role
  createdAt: string
  updatedAt: string
}

export interface Driver {
  id: string
  fullName: string
  phoneNumber: string
  licenseNumber: string
  status: DriverStatus
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
  assignment?: Assignment | null
}

export interface Vehicle {
  id: string
  registrationNumber: string
  make?: string | null
  model?: string | null
  year?: number | null
  createdAt: string
  updatedAt: string
  assignment?: Assignment | null
}

export interface Assignment {
  id: string
  driverId: string
  vehicleId: string
  assignedAt: string
  assignedBy: string
  status: AssignmentStatus
  unassignedAt?: string | null
  unassignedBy?: string | null
  driver?: Driver
  vehicle?: Vehicle
  assigner?: Pick<User, 'id' | 'name' | 'email'>
  unassigner?: Pick<User, 'id' | 'name' | 'email'>
}

// ==================== ENUMS ====================

export enum Role {
  ADMIN = 'ADMIN',
  OPERATIONS = 'OPERATIONS'
}

export enum DriverStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  INACTIVE = 'INACTIVE'
}

export enum AssignmentStatus {
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED'
}

// ==================== DTOs ====================

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface CreateDriverDTO {
  fullName: string
  phoneNumber: string
  licenseNumber: string
  status?: DriverStatus
}

export interface UpdateDriverDTO {
  fullName?: string
  phoneNumber?: string
  licenseNumber?: string
  status?: DriverStatus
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
  message?: string
  data?: T
  errors?: any[]
  timestamp?: string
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

// ==================== STATS ====================

export interface DashboardStats {
  totalDrivers: number
  activeDrivers: number
  totalVehicles: number
  assignedVehicles: number
  availableVehicles: number
  activeAssignments: number
}

export interface DriverStats {
  totalActiveDrivers: number
}

export interface VehicleStats {
  totalVehicles: number
  assignedVehicles: number
  availableVehicles: number
}

export interface AssignmentStats {
  activeAssignments: number
}

// ==================== AUDIT LOG ====================

export interface AuditLog {
  id: string
  userId: string
  action: string
  entity: string
  entityId: string
  oldValue: any | null
  newValue: any | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  user?: {
    id: string
    name: string
    email: string
    role: string
  }
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  SOFT_DELETE = 'SOFT_DELETE',
  RESTORE = 'RESTORE',
  ASSIGN = 'ASSIGN',
  UNASSIGN = 'UNASSIGN',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT'
}

export enum AuditEntity {
  DRIVER = 'DRIVER',
  VEHICLE = 'VEHICLE',
  ASSIGNMENT = 'ASSIGNMENT',
  USER = 'USER'
}