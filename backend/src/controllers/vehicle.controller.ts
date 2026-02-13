import { Request, Response, NextFunction } from "express";
import { vehicleService } from "../services/vehicle.service";
import { createAuditLog } from "../utils/audit.util";

export class VehicleController {
  async createVehicle(req: Request, res: Response, next: NextFunction) {
    try {
      const vehicle = await vehicleService.createVehicle(req.body);

      await createAuditLog({
        userId: req.user!.id,
        action: "CREATE_VEHICLE",
        entity: "VEHICLE",
        entityId: vehicle.id,
        newValue: vehicle,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(201).json({
        success: true,
        message: "Vehicle created successfully",
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  }

  //  Added underscore prefix for unused parameter
  async getAllVehicles(_req: Request, res: Response, next: NextFunction) {
    try {
      const vehicles = await vehicleService.getAllVehicles();

      res.status(200).json({
        success: true,
        data: vehicles,
      });
    } catch (error) {
      next(error);
    }
  }

  async getVehicleById(req: Request, res: Response, next: NextFunction) {
    try {
      const vehicle = await vehicleService.getVehicleById(req.params.id);

      res.status(200).json({
        success: true,
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateVehicle(req: Request, res: Response, next: NextFunction) {
    try {
      const oldVehicle = await vehicleService.getVehicleById(req.params.id);
      const vehicle = await vehicleService.updateVehicle(
        req.params.id,
        req.body,
      );

      await createAuditLog({
        userId: req.user!.id,
        action: "UPDATE_VEHICLE",
        entity: "VEHICLE",
        entityId: vehicle.id,
        oldValue: oldVehicle,
        newValue: vehicle,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(200).json({
        success: true,
        message: "Vehicle updated successfully",
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteVehicle(req: Request, res: Response, next: NextFunction) {
    try {
      const oldVehicle = await vehicleService.getVehicleById(req.params.id);
      await vehicleService.deleteVehicle(req.params.id);

      await createAuditLog({
        userId: req.user!.id,
        action: "DELETE_VEHICLE",
        entity: "VEHICLE",
        entityId: req.params.id,
        oldValue: oldVehicle,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(200).json({
        success: true,
        message: "Vehicle deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async getAvailableVehicles(_req: Request, res: Response, next: NextFunction) {
    try {
      const vehicles = await vehicleService.getAvailableVehicles();

      res.status(200).json({
        success: true,
        data: vehicles,
      });
    } catch (error) {
      next(error);
    }
  }

  async getVehicleStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await vehicleService.getVehicleStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const vehicleController = new VehicleController();
