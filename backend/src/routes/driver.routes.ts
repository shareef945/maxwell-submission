import { Router } from 'express'
import { driverController } from '../controllers/driver.controller'
import { authenticate } from '../middleware/auth.middleware'
import { authorize } from '../middleware/role.middleware'
import { validate } from '../middleware/validation.middleware'
import {
  createDriverSchema,
  updateDriverSchema,
  driverIdSchema
} from '../validators/driver.validator'
import { Role } from '../types'

const router = Router()

router.use(authenticate)

// GET /api/v1/drivers - View all drivers (Admin + Operations)
router.get(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  driverController.getAllDrivers
)

// GET /api/v1/drivers/stats - View driver statistics (Admin + Operations)
router.get(
  '/stats',
  authorize(Role.ADMIN, Role.OPERATIONS),
  driverController.getDriverStats
)

// GET /api/v1/drivers/:id - View single driver (Admin + Operations)
router.get(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(driverIdSchema),
  driverController.getDriverById
)

// POST /api/v1/drivers - Create driver (Admin + Operations)
router.post(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(createDriverSchema),
  driverController.createDriver
)

// PUT /api/v1/drivers/:id - Update driver (Admin + Operations)
router.put(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(updateDriverSchema),
  driverController.updateDriver
)

// DELETE /api/v1/drivers/:id - Deactivate driver (Admin ONLY)
router.delete(
  '/:id',
  authorize(Role.ADMIN),
  validate(driverIdSchema),
  driverController.deactivateDriver
)

// POST /api/v1/drivers/:id/restore - Restore driver (Admin ONLY)
router.post(
  '/:id/restore',
  authorize(Role.ADMIN),
  validate(driverIdSchema),
  driverController.restoreDriver
)

export default router