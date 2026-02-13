import { apiClient } from './api-client'
import { Vehicle, CreateVehicleDTO, UpdateVehicleDTO, VehicleStats } from '@/types'

class VehicleService {
  async getAllVehicles(): Promise<Vehicle[]> {
    return apiClient.get<Vehicle[]>('/vehicles')
  }

  async getAvailableVehicles(): Promise<Vehicle[]> {
    return apiClient.get<Vehicle[]>('/vehicles/available')
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    return apiClient.get<Vehicle>(`/vehicles/${id}`)
  }

  async createVehicle(data: CreateVehicleDTO): Promise<Vehicle> {
    return apiClient.post<Vehicle>('/vehicles', data)
  }

  async updateVehicle(id: string, data: UpdateVehicleDTO): Promise<Vehicle> {
    return apiClient.put<Vehicle>(`/vehicles/${id}`, data)
  }

  async deleteVehicle(id: string): Promise<void> {
    return apiClient.delete(`/vehicles/${id}`)
  }

  async getVehicleStats(): Promise<VehicleStats> {
    return apiClient.get<VehicleStats>('/vehicles/stats')
  }
}

export const vehicleService = new VehicleService()