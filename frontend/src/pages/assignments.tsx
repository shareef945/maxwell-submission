import React, { useState, useEffect } from "react";
import Layout from "@/components/common/Layout";
import AssignmentList from "@/components/assignments/AssignmentList";
import AssignmentForm from "@/components/assignments/AssignmentForm";
import Modal from "@/components/common/Modal";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAssignments } from "@/hooks/useAssignments";
import { useDrivers } from "@/hooks/useDrivers";
import { useVehicles } from "@/hooks/useVehicles";
import { useAuth } from "@/context/AuthContext";
import { Role } from "@/types";
import toast from "react-hot-toast";
import { boolean } from "zod";

export default function AssignmentsPage() {
  const { hasRole } = useAuth();
  const {
    assignments,
    loading,
    createAssignment,
    unassignVehicle,
    fetchAssignments,
  } = useAssignments();

  const { drivers, fetchDrivers } = useDrivers();
  const { vehicles, availableVehicles, fetchAvailableVehicles, fetchVehicles } =
    useVehicles();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeData = async () => {
      await Promise.all([
        fetchDrivers(),
        fetchVehicles(),
        fetchAvailableVehicles(),
        fetchAssignments(),
      ]);
      setIsInitialized(true);
    };
    initializeData();
  }, []);

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const handleAssign = async (data: {
    driverId: string;
    vehicleId: string;
  }) => {
    try {
      setIsSubmitting(true);
      setFormError(null);

      await createAssignment(data); // Toast shown in hook

      setIsModalOpen(false);
      await Promise.all([
        fetchAvailableVehicles(),
        fetchVehicles(),
        fetchDrivers(),
        fetchAssignments(),
      ]);
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to assign vehicle";
      setFormError(message);
      toast.error(message); // Only show error toasts in page
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnassign = async (assignment: any) => {
    if (!confirm("Are you sure you want to unassign this vehicle?")) return;

    try {
      await unassignVehicle(assignment.id); // Toast shown in hook

      await Promise.all([
        fetchAvailableVehicles(),
        fetchVehicles(),
        fetchDrivers(),
        fetchAssignments(),
      ]);
    } catch (err: any) {
      // Error toast already shown in hook
    }
  };

  const canAssign = hasRole([Role.ADMIN, Role.OPERATIONS]);
  const isLoading = !isInitialized || loading;

  return (
    <Layout allowedRoles={[Role.ADMIN, Role.OPERATIONS]}>
      <div className="space-y-6">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Assignments
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Assign and unassign vehicles to drivers
            </p>
          </div>
          {canAssign && !isLoading && (
            <div className="mt-4 sm:mt-0">
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={
                  availableVehicles.length === 0 ||
                  drivers.filter((d) => d.status === "ACTIVE" && !d.deletedAt)
                    .length === 0
                }
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Assign Vehicle
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <AssignmentList
                assignments={assignments}
                onUnassign={handleUnassign}
              />
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign Vehicle to Driver"
        size="lg"
      >
        {!isLoading && (
          <AssignmentForm
            key={String(isModalOpen)}
            drivers={drivers}
            vehicles={availableVehicles}
            assignments={assignments}
            onSubmit={handleAssign}
            onCancel={() => setIsModalOpen(false)}
            isLoading={isSubmitting}
            error={formError}
          />
        )}
      </Modal>
    </Layout>
  );
}
