import { z } from 'zod'

const phoneRegex = /^\+?[1-9]\d{1,14}$/

export const createDriverSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    phoneNumber: z.string().regex(phoneRegex, 'Invalid phone number format'),
    licenseNumber: z.string().min(5, 'License number must be at least 5 characters'),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'INACTIVE']).optional()
  })
})

export const updateDriverSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid driver ID format')
  }),
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
    phoneNumber: z.string().regex(phoneRegex, 'Invalid phone number format').optional(),
    licenseNumber: z.string().min(5, 'License number must be at least 5 characters').optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'INACTIVE']).optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  })
})

export const driverIdSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid driver ID format')
  })
})