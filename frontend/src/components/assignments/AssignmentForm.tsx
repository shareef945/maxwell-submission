import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Driver, Vehicle, Assignment } from '@/types'

const assignmentSchema = z.object({
  driverId: z.string().min(1, 'Please select a driver'),
  vehicleId: z.string().min(1, 'Please select a vehicle'),
})

type AssignmentFormData = z.infer<typeof assignmentSchema>

interface AssignmentFormProps {
  drivers: Driver[]
  vehicles: Vehicle[]
  assignments: Assignment[]
  onSubmit: (data: AssignmentFormData) => Promise<void>
  onCancel: () => void
  isLoading: boolean
  error?: string | null
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({
  drivers,
  vehicles,
  assignments,
  onSubmit,
  onCancel,
  isLoading,
  error,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      driverId: '',
      vehicleId: ''
    },
    mode: 'onChange',
    shouldUnregister: false
  })

  const driverId = watch('driverId')
  const vehicleId = watch('vehicleId')


  // Reset form when modal opens
  useEffect(() => {
    reset({
      driverId: '',
      vehicleId: ''
    })
  }, [reset])

  // Get set of driver IDs that have ACTIVE assignments
  const activeAssignedDriverIds = new Set(
    assignments
      .filter(a => a.status === 'ACTIVE')
      .map(a => a.driverId)
  )

  // Filter active drivers
  const activeDrivers = drivers.filter(d => 
    d.status === 'ACTIVE' && !d.deletedAt
  )
  
  // Filter available vehicles
  const availableVehicles = vehicles.filter(v => !v.assignment)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="driverId" className="block text-sm font-medium text-gray-700">
          Select Driver *
        </label>
        <select
          id="driverId"
          {...register('driverId')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          disabled={isLoading}
        >
          <option value="">Choose a driver...</option>
          {activeDrivers.map((driver) => {
            const isAssigned = activeAssignedDriverIds.has(driver.id)
            return (
              <option 
                key={driver.id} 
                value={driver.id}
                disabled={isAssigned}
              >
                {driver.fullName} - {driver.phoneNumber}
                {isAssigned ? ' (Already assigned)' : ''}
              </option>
            )
          })}
        </select>
        {errors.driverId && (
          <p className="mt-1 text-sm text-red-600">{errors.driverId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="vehicleId" className="block text-sm font-medium text-gray-700">
          Select Vehicle *
        </label>
        <select
          id="vehicleId"
          {...register('vehicleId')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          disabled={isLoading}
        >
          <option value="">Choose a vehicle...</option>
          {availableVehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.registrationNumber} 
              {vehicle.make && vehicle.model ? ` - ${vehicle.make} ${vehicle.model}` : ''}
            </option>
          ))}
        </select>
        {errors.vehicleId && (
          <p className="mt-1 text-sm text-red-600">{errors.vehicleId.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || !driverId || !vehicleId}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? 'Assigning...' : 'Assign Vehicle'}
        </button>
      </div>
    </form>
  )
}

export default AssignmentForm