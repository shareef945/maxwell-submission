import { Request, Response, NextFunction } from 'express'
import { assignmentService } from '../services/assignment.service'
import { createAuditLog } from '../utils/audit.util'

export class AssignmentController {
  // POST /api/v1/assignments
  async createAssignment(_req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await assignmentService.createAssignment(
        _req.body,
        _req.user!.id
      )

      await createAuditLog({
        userId: _req.user!.id,
        action: 'ASSIGN_VEHICLE',
        entity: 'ASSIGNMENT',
        entityId: assignment.id,
        newValue: assignment,
        ipAddress: _req.ip,
        userAgent: _req.get('user-agent')
      })

      res.status(201).json({
        success: true,
        message: 'Vehicle assigned successfully',
        data: assignment
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments
  async getAllAssignments(_req: Request, res: Response, next: NextFunction) {
    try {
      const includeHistory = _req.query.history === 'true'
      const assignments = includeHistory 
        ? await assignmentService.getAllAssignmentsWithHistory()
        : await assignmentService.getAllActiveAssignments()
      
      res.status(200).json({
        success: true,
        data: assignments
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/:id
  async getAssignmentById(_req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await assignmentService.getAssignmentById(_req.params.id)
      res.status(200).json({
        success: true,
        data: assignment
      })
    } catch (error) {
      next(error)
    }
  }

  // DELETE /api/v1/assignments/:id
  async unassignVehicle(_req: Request, res: Response, next: NextFunction) {
    try {

      const oldAssignment = await assignmentService.getAssignmentById(_req.params.id)
      const assignment = await assignmentService.unassignVehicle(
        _req.params.id, 
        _req.user!.id
      )

      await createAuditLog({
        userId: _req.user!.id,
        action: 'UNASSIGN_VEHICLE',
        entity: 'ASSIGNMENT',
        entityId: _req.params.id,
        oldValue: oldAssignment,
        newValue: assignment,
        ipAddress: _req.ip,
        userAgent: _req.get('user-agent')
      })

      res.status(200).json({
        success: true,
        message: 'Vehicle unassigned successfully',
        data: assignment
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/stats
  async getAssignmentStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await assignmentService.getAssignmentStats()
      res.status(200).json({
        success: true,
        data: stats
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/driver/:driverId
  async getDriverAssignment(_req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await assignmentService.getAssignmentByDriver(_req.params.driverId)
      res.status(200).json({
        success: true,
        data: assignment
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/vehicle/:vehicleId
  async getVehicleAssignment(_req: Request, res: Response, next: NextFunction) {
    try {
      const assignment = await assignmentService.getAssignmentByVehicle(_req.params.vehicleId)
      res.status(200).json({
        success: true,
        data: assignment
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/driver/:driverId/history
  async getDriverHistory(_req: Request, res: Response, next: NextFunction) {
    try {
      const history = await assignmentService.getDriverHistory(_req.params.driverId)
      res.status(200).json({
        success: true,
        data: history
      })
    } catch (error) {
      next(error)
    }
  }

  // GET /api/v1/assignments/vehicle/:vehicleId/history
  async getVehicleHistory(_req: Request, res: Response, next: NextFunction) {
    try {
      const history = await assignmentService.getVehicleHistory(_req.params.vehicleId)
      res.status(200).json({
        success: true,
        data: history
      })
    } catch (error) {
      next(error)
    }
  }
}

export const assignmentController = new AssignmentController()