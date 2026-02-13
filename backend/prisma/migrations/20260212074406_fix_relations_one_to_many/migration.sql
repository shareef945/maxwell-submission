-- DropIndex
DROP INDEX "assignments_driver_id_key";

-- DropIndex
DROP INDEX "assignments_driver_id_vehicle_id_key";

-- DropIndex
DROP INDEX "assignments_vehicle_id_key";

-- CreateIndex
CREATE INDEX "assignments_driver_id_idx" ON "assignments"("driver_id");

-- CreateIndex
CREATE INDEX "assignments_vehicle_id_idx" ON "assignments"("vehicle_id");

-- CreateIndex
CREATE INDEX "assignments_status_idx" ON "assignments"("status");

-- CreateIndex
CREATE INDEX "assignments_assigned_at_idx" ON "assignments"("assigned_at");
