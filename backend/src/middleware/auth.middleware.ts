import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt.util'
import { prisma } from '../config/database'
import { AppError } from './error.middleware'
import { RequestUser } from '../types'

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser
    }
  }
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401)
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)

    if (!decoded) {
      throw new AppError('Invalid or expired token', 401)
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        deletedAt: true
      }
    })

    if (!user) {
      throw new AppError('User not found', 401)
    }

    if (user.deletedAt) {
      throw new AppError('User account has been deactivated', 401)
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    }

    next()
  } catch (error) {
    next(error)
  }
}