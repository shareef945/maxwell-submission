import { PrismaClient, Role, DriverStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seeding...");

  // Clear existing data
  console.log("Clearing existing data...");
  await prisma.$executeRaw`TRUNCATE TABLE "assignments" CASCADE;`;
  await prisma.$executeRaw`TRUNCATE TABLE "drivers" CASCADE;`;
  await prisma.$executeRaw`TRUNCATE TABLE "vehicles" CASCADE;`;
  await prisma.$executeRaw`TRUNCATE TABLE "users" CASCADE;`;
  await prisma.$executeRaw`TRUNCATE TABLE "audit_logs" CASCADE;`;

  // Create users
  console.log("Creating users...");
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const opsPassword = await bcrypt.hash("Ops@123", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@swift.com",
      password: adminPassword,
      name: "John Admin",
      role: Role.ADMIN,
    },
  });

  const operations = await prisma.user.create({
    data: {
      email: "ops@swift.com",
      password: opsPassword,
      name: "Jane Operator",
      role: Role.OPERATIONS,
    },
  });

  // Create drivers
  console.log("Creating drivers...");
  await prisma.driver.createMany({
    data: [
      {
        fullName: "Michael Otieno",
        phoneNumber: "+254722123456",
        licenseNumber: "DL-2024-00123",
        status: DriverStatus.ACTIVE,
      },
      {
        fullName: "Sarah Wanjiku",
        phoneNumber: "+254733789012",
        licenseNumber: "DL-2024-00456",
        status: DriverStatus.ACTIVE,
      },
      {
        fullName: "David Kimani",
        phoneNumber: "+254744345678",
        licenseNumber: "DL-2024-00789",
        status: DriverStatus.ACTIVE,
      },
      {
        fullName: "Grace Akinyi",
        phoneNumber: "+254755901234",
        licenseNumber: "DL-2024-00901",
        status: DriverStatus.INACTIVE,
      },
    ],
  });

  // Create vehicles
  console.log("Creating vehicles...");
  await prisma.vehicle.createMany({
    data: [
      {
        registrationNumber: "KCD 123A",
        make: "Toyota",
        model: "Hilux",
        year: 2023,
      },
      {
        registrationNumber: "KCE 456B",
        make: "Isuzu",
        model: "D-Max",
        year: 2022,
      },
      {
        registrationNumber: "KCF 789C",
        make: "Mitsubishi",
        model: "Triton",
        year: 2023,
      },
      {
        registrationNumber: "KCG 012D",
        make: "Ford",
        model: "Ranger",
        year: 2024,
      },
      {
        registrationNumber: "KCH 345E",
        make: "Nissan",
        model: "Navara",
        year: 2023,
      },
    ],
  });

  // Get ALL ACTIVE drivers (3 of them)
  const activeDrivers = await prisma.driver.findMany({
    where: { status: DriverStatus.ACTIVE },
  });

  // Get first 3 vehicles
  const vehicles = await prisma.vehicle.findMany({
    take: 3,
  });

  // Create assignments for ALL 3 active drivers
  console.log("Creating assignments...");
  for (let i = 0; i < activeDrivers.length; i++) {
    if (activeDrivers[i] && vehicles[i]) {
      // Alternate between admin and operations for variety
      const assignedBy = i % 2 === 0 ? admin.id : operations.id;

      await prisma.assignment.create({
        data: {
          driverId: activeDrivers[i].id,
          vehicleId: vehicles[i].id,
          assignedBy,
          status: "ACTIVE",
        },
      });
    }
  }

  console.log("Seeding completed!");
  console.log("============================");
  console.log("Summary:");
  console.log(`Users: 2`);
  console.log(`Drivers: 4`);
  console.log(`Active: ${activeDrivers.length}`);
  console.log(`Inactive/Suspended: 1`);
  console.log(`Vehicles: 5`);
  console.log(`Active Assignments: ${activeDrivers.length}`);
  console.log("============================");
  console.log("Test Credentials:");
  console.log("Admin: admin@swift.com / Admin@123");
  console.log("Operations: ops@swift.com / Ops@123");
  console.log("============================");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
