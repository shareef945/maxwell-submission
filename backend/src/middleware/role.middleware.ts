import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";
import { Role } from "../types";

export const authorize = (...roles: Role[]) => {
  //  Added underscore prefix for unused 'res' parameter
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError("Insufficient permissions", 403));
    }

    next();
  };
};
