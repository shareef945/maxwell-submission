import { z } from 'zod'

export const createVehicleSchema = z.object({
  body: z.object({
    registrationNumber: z.string()
      .min(3, 'Registration number must be at least 3 characters')
      .max(20, 'Registration number must not exceed 20 characters'),
    make: z.string().optional(),
    model: z.string().optional(),
    year: z.number()
      .int('Year must be an integer')
      .min(1900, 'Year must be 1900 or later')
      .max(new Date().getFullYear() + 1, `Year cannot exceed ${new Date().getFullYear() + 1}`)
      .optional()
  })
})

export const updateVehicleSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid vehicle ID format')
  }),
  body: z.object({
    registrationNumber: z.string()
      .min(3, 'Registration number must be at least 3 characters')
      .max(20, 'Registration number must not exceed 20 characters')
      .optional(),
    make: z.string().optional(),
    model: z.string().optional(),
    year: z.number()
      .int('Year must be an integer')
      .min(1900, 'Year must be 1900 or later')
      .max(new Date().getFullYear() + 1, `Year cannot exceed ${new Date().getFullYear() + 1}`)
      .optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  })
})

export const vehicleIdSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid vehicle ID format')
  })
})