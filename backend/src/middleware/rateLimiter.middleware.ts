import rateLimit from 'express-rate-limit'
import { AppError } from './error.middleware'

// Auth rate limiter - stricter
export const authRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // 100 requests per window
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next, options) => {
    next(new AppError(options.message, 429))
  }
})

// API rate limiter - uses env vars
export const apiRateLimiter = rateLimit({
  windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW || '60000'), // 1 minute
  max: parseInt(process.env.API_RATE_LIMIT_MAX || '500'), // 500 requests per minute
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next, options) => {
    next(new AppError(options.message, 429))
  }
})