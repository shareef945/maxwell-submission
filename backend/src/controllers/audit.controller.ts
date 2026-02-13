import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database";
import { AppError } from "../middleware/error.middleware";
import { Role } from "../types/index";

export class AuditController {
  // GET /api/v1/audit-logs
  //  Added underscore prefix for unused parameter? No, req IS used here
  async getAllAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      // Only admins can access audit logs
      if (req.user?.role !== Role.ADMIN) {
        throw new AppError("Admin access required", 403);
      }

      const { entity, action, userId, startDate, endDate } = req.query;

      const where: any = {};

      if (entity) where.entity = entity;
      if (action) where.action = action;
      if (userId) where.userId = userId;
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate as string);
        if (endDate) where.createdAt.lte = new Date(endDate as string);
      }

      const logs = await prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      res.status(200).json({
        success: true,
        data: logs,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/audit-logs/:entity/:entityId
  async getEntityAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== Role.ADMIN) {
        throw new AppError("Admin access required", 403);
      }

      const { entity, entityId } = req.params;

      const logs = await prisma.auditLog.findMany({
        where: {
          entity: entity.toUpperCase(),
          entityId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      res.status(200).json({
        success: true,
        data: logs,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const auditController = new AuditController();
