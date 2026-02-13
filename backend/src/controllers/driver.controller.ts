import { Request, Response, NextFunction } from "express";
import { driverService } from "../services/driver.service";
import { createAuditLog } from "../utils/audit.util";

export class DriverController {
  async createDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const driver = await driverService.createDriver(req.body);

      await createAuditLog({
        userId: req.user!.id,
        action: "CREATE_DRIVER",
        entity: "DRIVER",
        entityId: driver.id,
        newValue: driver,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(201).json({
        success: true,
        message: "Driver created successfully",
        data: driver,
      });
    } catch (error) {
      next(error);
    }
  }

  //  Added underscore prefix for unused parameter
  async getAllDrivers(_req: Request, res: Response, next: NextFunction) {
    try {
      const drivers = await driverService.getAllDrivers();

      res.status(200).json({
        success: true,
        data: drivers,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDriverById(req: Request, res: Response, next: NextFunction) {
    try {
      const driver = await driverService.getDriverById(req.params.id);

      res.status(200).json({
        success: true,
        data: driver,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const oldDriver = await driverService.getDriverById(req.params.id);
      const driver = await driverService.updateDriver(req.params.id, req.body);

      await createAuditLog({
        userId: req.user!.id,
        action: "UPDATE_DRIVER",
        entity: "DRIVER",
        entityId: driver.id,
        oldValue: oldDriver,
        newValue: driver,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(200).json({
        success: true,
        message: "Driver updated successfully",
        data: driver,
      });
    } catch (error) {
      next(error);
    }
  }

  async deactivateDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const oldDriver = await driverService.getDriverById(req.params.id);
      const driver = await driverService.deactivateDriver(req.params.id);

      await createAuditLog({
        userId: req.user!.id,
        action: "DEACTIVATE_DRIVER",
        entity: "DRIVER",
        entityId: driver.id,
        oldValue: oldDriver,
        newValue: driver,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(200).json({
        success: true,
        message: "Driver deactivated successfully",
        data: driver,
      });
    } catch (error) {
      next(error);
    }
  }

  async restoreDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const driver = await driverService.restoreDriver(req.params.id);

      await createAuditLog({
        userId: req.user!.id,
        action: "RESTORE_DRIVER",
        entity: "DRIVER",
        entityId: driver.id,
        newValue: driver,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(200).json({
        success: true,
        message: "Driver restored successfully",
        data: driver,
      });
    } catch (error) {
      next(error);
    }
  }

  //  Added underscore prefix for unused parameter
  async getDriverStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await driverService.getDriverStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const driverController = new DriverController();
