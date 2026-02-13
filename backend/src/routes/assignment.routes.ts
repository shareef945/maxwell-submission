import { Router } from 'express'
import { assignmentController } from '../controllers/assignment.controller'
import { authenticate } from '../middleware/auth.middleware'
import { authorize } from '../middleware/role.middleware'
import { validate } from '../middleware/validation.middleware'
import {
  createAssignmentSchema,
  assignmentIdSchema
} from '../validators/assignment.validator'
import { Role } from '../types'

const router = Router()

router.use(authenticate)

// GET /api/v1/assignments - View all active assignments (Admin + Operations)
router.get(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  assignmentController.getAllAssignments
)

// GET /api/v1/assignments/stats - View assignment statistics (Admin + Operations)
router.get(
  '/stats',
  authorize(Role.ADMIN, Role.OPERATIONS),
  assignmentController.getAssignmentStats
)

// GET /api/v1/assignments/driver/:driverId - View driver assignment (Admin + Operations)
router.get(
  '/driver/:driverId',
  authorize(Role.ADMIN, Role.OPERATIONS),
  assignmentController.getDriverAssignment
)

// GET /api/v1/assignments/vehicle/:vehicleId - View vehicle assignment (Admin + Operations)
router.get(
  '/vehicle/:vehicleId',
  authorize(Role.ADMIN, Role.OPERATIONS),
  assignmentController.getVehicleAssignment
)

// GET /api/v1/assignments/:id - View single assignment (Admin + Operations)
router.get(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(assignmentIdSchema),
  assignmentController.getAssignmentById
)

// POST /api/v1/assignments - Create assignment (Admin + Operations)
router.post(
  '/',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(createAssignmentSchema),
  assignmentController.createAssignment
)

// DELETE /api/v1/assignments/:id - Unassign vehicle (Admin + Operations)
router.delete(
  '/:id',
  authorize(Role.ADMIN, Role.OPERATIONS),
  validate(assignmentIdSchema),
  assignmentController.unassignVehicle
)

// GET /api/v1/assignments/driver/:driverId/history - View driver history (Admin ONLY)
router.get(
  '/driver/:driverId/history',
  authorize(Role.ADMIN),
  assignmentController.getDriverHistory
)

// GET /api/v1/assignments/vehicle/:vehicleId/history - View vehicle history (Admin ONLY)
router.get(
  '/vehicle/:vehicleId/history',
  authorize(Role.ADMIN),
  assignmentController.getVehicleHistory
)

export default router