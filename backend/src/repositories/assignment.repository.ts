import { AssignmentStatus } from "@prisma/client";
import { prisma } from "../config/database";
import { CreateAssignmentDTO } from "../types";

export class AssignmentRepository {
  async create(data: CreateAssignmentDTO, assignedBy: string) {
    return prisma.assignment.create({
      data: {
        driverId: data.driverId,
        vehicleId: data.vehicleId,
        assignedBy,
        status: AssignmentStatus.ACTIVE,
      },
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            licenseNumber: true,
            status: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            registrationNumber: true,
            make: true,
            model: true,
            year: true,
          },
        },
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findAllActive() {
    return prisma.assignment.findMany({
      where: {
        status: AssignmentStatus.ACTIVE,
      },
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            licenseNumber: true,
            status: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            registrationNumber: true,
            make: true,
            model: true,
            year: true,
          },
        },
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        unassigner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }

  async findById(id: string) {
    return prisma.assignment.findUnique({
      where: { id },
      include: {
        driver: true,
        vehicle: true,
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        unassigner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findByDriverId(driverId: string) {
    return prisma.assignment.findFirst({
      where: {
        driverId,
        status: AssignmentStatus.ACTIVE,
      },
      include: {
        vehicle: true,
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }

  async findByVehicleId(vehicleId: string) {
    return prisma.assignment.findFirst({
      where: {
        vehicleId,
        status: AssignmentStatus.ACTIVE,
      },
      include: {
        driver: true,
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }

  async unassign(id: string, unassignedBy: string) {
    return prisma.assignment.update({
      where: { id },
      data: {
        status: AssignmentStatus.ENDED,
        unassignedAt: new Date(),
        unassignedBy,
      },
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            registrationNumber: true,
          },
        },
        unassigner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async isDriverAssigned(driverId: string): Promise<boolean> {
    const count = await prisma.assignment.count({
      where: {
        driverId,
        status: AssignmentStatus.ACTIVE,
      },
    });
    return count > 0;
  }

  async isVehicleAssigned(vehicleId: string): Promise<boolean> {
    const count = await prisma.assignment.count({
      where: {
        vehicleId,
        status: AssignmentStatus.ACTIVE,
      },
    });
    return count > 0;
  }

  async countActive(): Promise<number> {
    return prisma.assignment.count({
      where: {
        status: AssignmentStatus.ACTIVE,
      },
    });
  }

  async getDriverHistory(driverId: string) {
    return prisma.assignment.findMany({
      where: { driverId },
      include: {
        vehicle: true,
        assigner: {
          select: {
            name: true,
            email: true,
          },
        },
        unassigner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }

  async getVehicleHistory(vehicleId: string) {
    return prisma.assignment.findMany({
      where: { vehicleId },
      include: {
        driver: {
          select: {
            fullName: true,
            phoneNumber: true,
          },
        },
        assigner: {
          select: {
            name: true,
            email: true,
          },
        },
        unassigner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }

  async findAllWithHistory() {
    return prisma.assignment.findMany({
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            registrationNumber: true,
            make: true,
            model: true,
          },
        },
        assigner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        unassigner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });
  }
}

export const assignmentRepository = new AssignmentRepository();
