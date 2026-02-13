import React, { useState } from "react";
import Layout from "@/components/common/Layout";
import DriverList from "@/components/drivers/DriverList";
import DriverForm from "@/components/drivers/DriverForm";
import Modal from "@/components/common/Modal";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useDrivers } from "@/hooks/useDrivers";
import { useAuth } from "@/context/AuthContext";
import { Driver } from "@/types";
import { Role } from "@/types";
import toast from 'react-hot-toast'

export default function DriversPage() {
  const { hasRole } = useAuth();
  const { drivers, loading, createDriver, updateDriver, deactivateDriver } =
    useDrivers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateDriver = async (data: any) => {
    try {
      setIsSubmitting(true);
      await createDriver(data);
      setIsModalOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create driver");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateDriver = async (data: any) => {
    if (!editingDriver) return;
    try {
      setIsSubmitting(true);
      await updateDriver(editingDriver.id, data);
      setIsModalOpen(false);
      setEditingDriver(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update driver");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivateDriver = async (driver: Driver) => {
    if (!hasRole([Role.ADMIN])) {
      toast.error("Admin access required");
      return;
    }
    if (!confirm(`Are you sure you want to deactivate ${driver.fullName}?`))
      return;

    try {
      await deactivateDriver(driver.id);
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error("Admin access required");
      } else {
        toast.error(
          err.response?.data?.message || "Failed to deactivate driver",
        );
      }
    }
  };

  const canEdit = hasRole([Role.ADMIN, Role.OPERATIONS]);
  const canDeactivate = hasRole([Role.ADMIN]);

  return (
    <Layout allowedRoles={[Role.ADMIN, Role.OPERATIONS]}>
      <div className="space-y-6">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Drivers</h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage your drivers and their assignments
            </p>
          </div>
          {canEdit && (
            <div className="mt-4 sm:mt-0">
              <button
                onClick={() => {
                  setEditingDriver(null);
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
                Add Driver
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
            <div className="w-full overflow-x-auto">
              <div className="min-w-[1200px] p-6">
                <DriverList
                  drivers={drivers}
                  onView={(driver) => {
                    setViewingDriver(driver);
                    setIsViewModalOpen(true);
                  }}
                  onEdit={
                    canEdit
                      ? (driver) => {
                          setEditingDriver(driver);
                          setIsModalOpen(true);
                        }
                      : () => {}
                  }
                  onDeactivate={canDeactivate ? handleDeactivateDriver : undefined}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Driver Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDriver(null);
        }}
        title={editingDriver ? "Edit Driver" : "Add New Driver"}
      >
        <DriverForm
          driver={editingDriver}
          onSubmit={editingDriver ? handleUpdateDriver : handleCreateDriver}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingDriver(null);
          }}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* View Driver Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingDriver(null);
        }}
        title="Driver Details"
        size="sm"
      >
        {viewingDriver && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Full Name
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {viewingDriver.fullName}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Phone Number
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {viewingDriver.phoneNumber}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                License Number
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {viewingDriver.licenseNumber}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Status
              </label>
              <p className="mt-1">
                <span
                  className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    viewingDriver.status === "ACTIVE"
                      ? "bg-green-100 text-green-800"
                      : viewingDriver.status === "SUSPENDED"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {viewingDriver.status}
                </span>
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Assigned Vehicle
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {viewingDriver.assignment?.vehicle?.registrationNumber ||
                  "Not assigned"}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Created At
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(viewingDriver.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Last Updated
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(viewingDriver.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}