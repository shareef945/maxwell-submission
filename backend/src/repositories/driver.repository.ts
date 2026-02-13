import { DriverStatus } from "@prisma/client";
import { prisma } from "../config/database";
import { CreateDriverDTO, UpdateDriverDTO } from "../types";

export class DriverRepository {
  async create(data: CreateDriverDTO) {
    return prisma.driver.create({
      data: {
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        licenseNumber: data.licenseNumber,
        status: data.status || DriverStatus.ACTIVE,
      },
    });
  }

  async findAll(includeDeleted = false) {
    return prisma.driver.findMany({
      where: includeDeleted ? {} : { deletedAt: null },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            vehicle: true,
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
        auditLogs: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(id: string, includeDeleted = false) {
    return prisma.driver.findFirst({
      where: {
        id,
        ...(includeDeleted ? {} : { deletedAt: null }),
      },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            vehicle: true,
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
    });
  }

  async findByPhoneNumber(phoneNumber: string) {
    return prisma.driver.findUnique({
      where: { phoneNumber },
    });
  }

  async findByLicenseNumber(licenseNumber: string) {
    return prisma.driver.findUnique({
      where: { licenseNumber },
    });
  }

  async update(id: string, data: UpdateDriverDTO) {
    return prisma.driver.update({
      where: { id },
      data: {
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        licenseNumber: data.licenseNumber,
        status: data.status,
      },
    });
  }

  async softDelete(id: string) {
    return prisma.driver.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: DriverStatus.INACTIVE,
      },
    });
  }

  async restore(id: string) {
    return prisma.driver.update({
      where: { id },
      data: {
        deletedAt: null,
        status: DriverStatus.ACTIVE,
      },
    });
  }

  async checkExists(id: string): Promise<boolean> {
    const count = await prisma.driver.count({
      where: { id, deletedAt: null },
    });
    return count > 0;
  }

  async countActive(): Promise<number> {
    return prisma.driver.count({
      where: {
        status: DriverStatus.ACTIVE,
        deletedAt: null,
      },
    });
  }

  // NEW METHOD - Get current active assignment
  async getCurrentAssignment(driverId: string) {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            vehicle: true,
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
    });
    return driver?.assignments[0] || null;
  }
}

export const driverRepository = new DriverRepository();
