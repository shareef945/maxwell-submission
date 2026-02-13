import { apiClient } from './api-client'
import { Driver, CreateDriverDTO, UpdateDriverDTO, DriverStats } from '@/types'

class DriverService {
  async getAllDrivers(): Promise<Driver[]> {
    return apiClient.get<Driver[]>('/drivers')
  }

  async getDriverById(id: string): Promise<Driver> {
    return apiClient.get<Driver>(`/drivers/${id}`)
  }

  async createDriver(data: CreateDriverDTO): Promise<Driver> {
    return apiClient.post<Driver>('/drivers', data)
  }

  async updateDriver(id: string, data: UpdateDriverDTO): Promise<Driver> {
    return apiClient.put<Driver>(`/drivers/${id}`, data)
  }

  async deactivateDriver(id: string): Promise<Driver> {
    return apiClient.delete<Driver>(`/drivers/${id}`)
  }

  async restoreDriver(id: string): Promise<Driver> {
    return apiClient.post<Driver>(`/drivers/${id}/restore`, {})
  }

  async getDriverStats(): Promise<DriverStats> {
    return apiClient.get<DriverStats>('/drivers/stats')
  }
}

export const driverService = new DriverService()