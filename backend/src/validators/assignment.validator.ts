import { z } from 'zod'

export const createAssignmentSchema = z.object({
  body: z.object({
    driverId: z.string().cuid('Invalid driver ID format'),
    vehicleId: z.string().cuid('Invalid vehicle ID format')
  })
})

export const assignmentIdSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid assignment ID format')
  })
})