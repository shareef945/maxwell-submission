import { Router } from 'express'
import { authController } from '../controllers/auth.controller'
import { validate } from '../middleware/validation.middleware'
import { loginSchema, registerSchema } from '../validators/auth.validator'
import { authenticate } from '../middleware/auth.middleware'
import { authorize } from '../middleware/role.middleware'
import { authRateLimiter } from '../middleware/rateLimiter.middleware'
import { Role } from '../types'

const router = Router()

// POST /api/v1/auth/login - Public endpoint (rate limited)
router.post(
  '/login',
  authRateLimiter,
  validate(loginSchema),
  authController.login
)

// POST /api/v1/auth/register - Admin ONLY (rate limited)
router.post(
  '/register',
  authRateLimiter,
  authenticate,
  authorize(Role.ADMIN),
  validate(registerSchema),
  authController.register
)

// GET /api/v1/auth/me - Get current user (Authenticated users)
router.get(
  '/me',
  authenticate,
  authController.getCurrentUser
)

// POST /api/v1/auth/logout - Logout (Authenticated users)
router.post(
  '/logout',
  authenticate,
  authController.logout
)

export default router