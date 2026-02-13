import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Driver, DriverStatus } from "@/types";

const driverSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z
    .string()
    .regex(
      /^\+?[1-9]\d{1,14}$/,
      "Invalid phone number format. Use international format: +254700123456",
    ),
  licenseNumber: z
    .string()
    .min(5, "License number must be at least 5 characters"),
  status: z.enum(["ACTIVE", "SUSPENDED", "INACTIVE"]).default("ACTIVE"),
});

type DriverFormData = z.infer<typeof driverSchema>;

interface DriverFormProps {
  driver?: Driver | null;
  onSubmit: (data: DriverFormData) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

const DriverForm: React.FC<DriverFormProps> = ({
  driver,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<DriverFormData>({
    resolver: zodResolver(driverSchema) as any,
    defaultValues: {
      fullName: driver?.fullName || "",
      phoneNumber: driver?.phoneNumber || "",
      licenseNumber: driver?.licenseNumber || "",
      status: driver?.status || "ACTIVE",
    },
  });

  const selectedStatus = watch("status");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Full Name */}
      <div>
        <label
          htmlFor="fullName"
          className="block text-sm font-medium text-gray-700"
        >
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="fullName"
          {...register("fullName")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="John Doe"
          disabled={isLoading}
        />
        {errors.fullName && (
          <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
        )}
      </div>

      {/* Phone Number */}
      <div>
        <label
          htmlFor="phoneNumber"
          className="block text-sm font-medium text-gray-700"
        >
          Phone Number <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          id="phoneNumber"
          {...register("phoneNumber")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="+254700123456"
          disabled={isLoading}
        />
        {errors.phoneNumber && (
          <p className="mt-1 text-sm text-red-600">
            {errors.phoneNumber.message}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          International format: +254700123456
        </p>
      </div>

      {/* License Number */}
      <div>
        <label
          htmlFor="licenseNumber"
          className="block text-sm font-medium text-gray-700"
        >
          License Number <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="licenseNumber"
          {...register("licenseNumber")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="DL-2024-00123"
          disabled={isLoading}
        />
        {errors.licenseNumber && (
          <p className="mt-1 text-sm text-red-600">
            {errors.licenseNumber.message}
          </p>
        )}
      </div>

      {/* Status */}
      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-gray-700"
        >
          Status
        </label>
        <select
          id="status"
          {...register("status")}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          disabled={isLoading || !!driver?.deletedAt}
        >
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        {selectedStatus === "SUSPENDED" && (
          <p className="mt-2 text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
            Suspended drivers cannot be assigned vehicles until reactivated.
          </p>
        )}
        {selectedStatus === "INACTIVE" && (
          <p className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
            Inactive drivers are considered deactivated and cannot be assigned
            vehicles.
          </p>
        )}
      </div>

      {/* Metadata for existing driver */}
      {driver && (
        <div className="bg-gray-50 p-4 rounded-md space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Driver Metadata</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <span className="text-gray-500">Created:</span>
            <span className="text-gray-900">
              {new Date(driver.createdAt).toLocaleString()}
            </span>
            <span className="text-gray-500">Last Updated:</span>
            <span className="text-gray-900">
              {new Date(driver.updatedAt).toLocaleString()}
            </span>
            {driver.deletedAt && (
              <>
                <span className="text-gray-500">Deactivated:</span>
                <span className="text-gray-900">
                  {new Date(driver.deletedAt).toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Saving...
            </>
          ) : driver ? (
            "Update Driver"
          ) : (
            "Create Driver"
          )}
        </button>
      </div>
    </form>
  );
};

export default DriverForm;
