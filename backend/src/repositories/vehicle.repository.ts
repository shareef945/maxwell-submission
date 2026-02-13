import { prisma } from "../config/database";
import { CreateVehicleDTO, UpdateVehicleDTO } from "../types";

export class VehicleRepository {
  async create(data: CreateVehicleDTO) {
    return prisma.vehicle.create({
      data: {
        registrationNumber: data.registrationNumber,
        make: data.make,
        model: data.model,
        year: data.year,
      },
    });
  }

  async findAll() {
    return prisma.vehicle.findMany({
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            driver: true,
            assigner: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(id: string) {
    return prisma.vehicle.findUnique({
      where: { id },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            driver: true,
            assigner: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
    });
  }

  async findByRegistrationNumber(registrationNumber: string) {
    return prisma.vehicle.findUnique({
      where: { registrationNumber },
    });
  }

  async update(id: string, data: UpdateVehicleDTO) {
    return prisma.vehicle.update({
      where: { id },
      data: {
        registrationNumber: data.registrationNumber,
        make: data.make,
        model: data.model,
        year: data.year,
      },
    });
  }

  async delete(id: string) {
    return prisma.vehicle.delete({
      where: { id },
    });
  }

  async checkExists(id: string): Promise<boolean> {
    const count = await prisma.vehicle.count({
      where: { id },
    });
    return count > 0;
  }

  async findAvailable() {
    return prisma.vehicle.findMany({
      where: {
        assignments: {
          none: {
            status: "ACTIVE",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async countTotal(): Promise<number> {
    return prisma.vehicle.count();
  }

  async countAssigned(): Promise<number> {
    return prisma.vehicle.count({
      where: {
        assignments: {
          some: {
            status: "ACTIVE",
          },
        },
      },
    });
  }

  // NEW METHOD - Get current active assignment
  async getCurrentAssignment(vehicleId: string) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: {
            driver: true,
          },
          take: 1,
          orderBy: {
            assignedAt: "desc",
          },
        },
      },
    });
    return vehicle?.assignments[0] || null;
  }
}

export const vehicleRepository = new VehicleRepository();
