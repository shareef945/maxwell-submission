import { Request, Response, NextFunction } from 'express'
import { authService } from '../services/auth.service'
import { createAuditLog } from '../utils/audit.util'

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body)
      
      await createAuditLog({
        userId: result.user.id,
        action: 'LOGIN',
        entity: 'USER',
        entityId: result.user.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      })

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      })
    } catch (error) {
      next(error)
    }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body)

      await createAuditLog({
        userId: result.user.id,
        action: 'REGISTER',
        entity: 'USER',
        entityId: result.user.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      })

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: result
      })
    } catch (error) {
      next(error)
    }
  }

  async getCurrentUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getCurrentUser(req.user!.id)
      
      res.status(200).json({
        success: true,
        data: user
      })
    } catch (error) {
      next(error)
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      await createAuditLog({
        userId: req.user!.id,
        action: 'LOGOUT',
        entity: 'USER',
        entityId: req.user!.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      })

      res.status(200).json({
        success: true,
        message: 'Logout successful'
      })
    } catch (error) {
      next(error)
    }
  }
}

export const authController = new AuthController()