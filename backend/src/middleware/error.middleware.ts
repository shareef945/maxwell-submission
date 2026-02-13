import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { logger } from '../utils/logger.util'
import { ApiResponse } from '../types'

export class AppError extends Error {
  statusCode: number
  isOperational: boolean

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
    Error.captureStackTrace(this, this.constructor)
  }
}

// ✅ Add _ prefix to indicate intentionally unused parameter
export const errorHandler = (
  err: Error | AppError | ZodError | Prisma.PrismaClientKnownRequestError,
  req: Request,
  res: Response,
  _next: NextFunction  // ✅ Prefix with underscore
) => {
  let statusCode = 500
  let message = 'Internal server error'
  let errors: any[] | undefined

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400
    message = 'Validation failed'
    errors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }))
  }

  // Handle custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
  }

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        statusCode = 409
        message = 'Unique constraint violation'
        errors = [{
          field: err.meta?.target,
          message: 'This record already exists'
        }]
        break
      case 'P2025':
        statusCode = 404
        message = 'Record not found'
        break
      default:
        statusCode = 400
        message = 'Database error'
    }
  }

  // Log error
  logger.error(`${statusCode} - ${message}`, {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip
  })

  const response: ApiResponse = {
    success: false,
    statusCode,
    message,
    errors,
    timestamp: new Date().toISOString(),
    path: req.path
  }

  res.status(statusCode).json(response)
}