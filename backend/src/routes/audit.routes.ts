import { Router } from 'express'
import { auditController } from '../controllers/audit.controller'
import { authenticate } from '../middleware/auth.middleware'
import { authorize } from '../middleware/role.middleware'
import { Role } from '../types'

const router = Router()

router.use(authenticate)

// All audit routes are admin-only
router.use(authorize(Role.ADMIN))

// GET /api/v1/audit-logs - Get all audit logs with filters
router.get('/', auditController.getAllAuditLogs)

// GET /api/v1/audit-logs/:entity/:entityId - Get logs for specific entity
router.get('/:entity/:entityId', auditController.getEntityAuditLogs)

export default router