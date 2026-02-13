import React, { useState } from "react";
import Layout from "@/components/common/Layout";
import VehicleList from "@/components/vehicles/VehicleList";
import VehicleForm from "@/components/vehicles/VehicleForm";
import Modal from "@/components/common/Modal";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useVehicles } from "@/hooks/useVehicles";
import { useAuth } from "@/context/AuthContext";
import { Vehicle } from "@/types";
import { Role } from "@/types";
import toast from "react-hot-toast";

export default function VehiclesPage() {
  const { hasRole } = useAuth();
  const {
    vehicles,
    loading,
    createVehicle,
    updateVehicle,
    deleteVehicle,
  } = useVehicles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateVehicle = async (data: any) => {
    try {
      setIsSubmitting(true);
      await createVehicle(data);
      setIsModalOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create vehicle");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateVehicle = async (data: any) => {
    if (!editingVehicle) return;
    try {
      setIsSubmitting(true);
      await updateVehicle(editingVehicle.id, data);
      setIsModalOpen(false);
      setEditingVehicle(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update vehicle");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVehicle = async (vehicle: Vehicle) => {
    if (!hasRole([Role.ADMIN])) {
      toast.error("Admin access required");
      return;
    }
    if (
      !confirm(
        `Are you sure you want to delete vehicle ${vehicle.registrationNumber}?`,
      )
    )
      return;

    try {
      await deleteVehicle(vehicle.id);
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error("Admin access required");
      } else {
        toast.error(err.response?.data?.message || "Failed to delete vehicle");
      }
    }
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsModalOpen(true);
  };

  const canEdit = hasRole([Role.ADMIN, Role.OPERATIONS]);
  const canDelete = hasRole([Role.ADMIN]);

  return (
    <Layout allowedRoles={[Role.ADMIN, Role.OPERATIONS]}>
      <div className="space-y-6">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Vehicles</h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage your fleet vehicles
            </p>
          </div>
          {canEdit && (
            <div className="mt-4 sm:mt-0">
              <button
                onClick={() => {
                  setEditingVehicle(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg
                  className="-ml-1 mr-2 h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Add Vehicle
              </button>
            </div>
          )}
        </div>

        {/* CARD CONTAINER - NO OVERFLOW HIDDEN */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            /* SCROLLABLE WRAPPER */
            <div className="w-full overflow-x-auto">
              <div className="min-w-[1200px] p-6">
                <VehicleList
                  vehicles={vehicles}
                  onEdit={handleEditVehicle}
                  onDelete={canDelete ? handleDeleteVehicle : undefined}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingVehicle(null);
        }}
        title={editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
      >
        <VehicleForm
          vehicle={editingVehicle}
          onSubmit={editingVehicle ? handleUpdateVehicle : handleCreateVehicle}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingVehicle(null);
          }}
          isLoading={isSubmitting}
        />
      </Modal>
    </Layout>
  );
}