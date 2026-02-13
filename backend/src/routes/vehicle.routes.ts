import { Router } from 'express'
import { vehicleController } from '../controllers/vehicle.controller'
import { authenticate } from '../middleware/auth.middleware'
import { authorize } from '../middleware/role.middleware'
import { validate } from '../middleware/validation.middleware'
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleIdSchema
} from '../validators/vehicle.validator'
import { Role } from '../types'

const router = Router()

router.use(authenticate)

// GET /api/v1/vehicles - View all vehicles (Admin + Operations)
router.get(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  vehicleController.getAllVehicles
)

// GET /api/v1/vehicles/available - View available vehicles (Admin + Operations)
router.get(
  '/available',
  authorize(Role.ADMIN, Role.OPERATIONS),
  vehicleController.getAvailableVehicles
)

// GET /api/v1/vehicles/stats - View vehicle statistics (Admin + Operations)
router.get(
  '/stats',
  authorize(Role.ADMIN, Role.OPERATIONS),
  vehicleController.getVehicleStats
)

// GET /api/v1/vehicles/:id - View single vehicle (Admin + Operations)
router.get(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(vehicleIdSchema),
  vehicleController.getVehicleById
)

// POST /api/v1/vehicles - Create vehicle (Admin + Operations)
router.post(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(createVehicleSchema),
  vehicleController.createVehicle
)

// PUT /api/v1/vehicles/:id - Update vehicle (Admin + Operations)
router.put(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(updateVehicleSchema),
  vehicleController.updateVehicle
)

// DELETE /api/v1/vehicles/:id - Delete vehicle (Admin ONLY)
router.delete(
  '/:id',
  authorize(Role.ADMIN),
  validate(vehicleIdSchema),
  vehicleController.deleteVehicle
)

export default router