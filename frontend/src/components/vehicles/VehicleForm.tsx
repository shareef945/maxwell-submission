import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Vehicle } from "@/types";

const vehicleSchema = z.object({
  registrationNumber: z
    .string()
    .min(3, "Registration number must be at least 3 characters")
    .max(20, "Registration number must not exceed 20 characters")
    .regex(
      /^[A-Z0-9\s-]+$/,
      "Registration number can only contain uppercase letters, numbers, spaces and hyphens",
    ),
  make: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  year: z.coerce
    .number()
    .int("Year must be a valid number")
    .min(1900, "Year must be 1900 or later")
    .max(
      new Date().getFullYear() + 1,
      `Year cannot exceed ${new Date().getFullYear() + 1}`,
    )
    .optional()
    .nullable(),
});

type VehicleFormData = z.infer<typeof vehicleSchema>;

interface VehicleFormProps {
  vehicle?: Vehicle | null;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

const VehicleForm: React.FC<VehicleFormProps> = ({
  vehicle,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema) as any,
    defaultValues: {
      registrationNumber: vehicle?.registrationNumber || "",
      make: vehicle?.make || "",
      model: vehicle?.model || "",
      year: vehicle?.year || undefined,
    },
  });

  const currentYear = new Date().getFullYear();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Registration Number */}
      <div>
        <label
          htmlFor="registrationNumber"
          className="block text-sm font-medium text-gray-700"
        >
          Registration Number <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="registrationNumber"
          {...register("registrationNumber")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm uppercase"
          placeholder="KCD 123A"
          style={{ textTransform: "uppercase" }}
          disabled={isLoading}
        />
        {errors.registrationNumber && (
          <p className="mt-1 text-sm text-red-600">
            {errors.registrationNumber.message}
          </p>
        )}
      </div>

      {/* Make */}
      <div>
        <label
          htmlFor="make"
          className="block text-sm font-medium text-gray-700"
        >
          Make
        </label>
        <input
          type="text"
          id="make"
          {...register("make")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="Toyota"
          disabled={isLoading}
        />
      </div>

      {/* Model */}
      <div>
        <label
          htmlFor="model"
          className="block text-sm font-medium text-gray-700"
        >
          Model
        </label>
        <input
          type="text"
          id="model"
          {...register("model")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="Hilux"
          disabled={isLoading}
        />
      </div>

      {/* Year */}
      <div>
        <label
          htmlFor="year"
          className="block text-sm font-medium text-gray-700"
        >
          Year
        </label>
        <input
          type="number"
          id="year"
          {...register("year")}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder={currentYear.toString()}
          min="1900"
          max={currentYear + 1}
          disabled={isLoading}
        />
        {errors.year && (
          <p className="mt-1 text-sm text-red-600">{errors.year.message}</p>
        )}
      </div>

      {/* Metadata for existing vehicle */}
      {vehicle && (
        <div className="bg-gray-50 p-4 rounded-md space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            Vehicle Metadata
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <span className="text-gray-500">Created:</span>
            <span className="text-gray-900">
              {new Date(vehicle.createdAt).toLocaleString()}
            </span>
            <span className="text-gray-500">Last Updated:</span>
            <span className="text-gray-900">
              {new Date(vehicle.updatedAt).toLocaleString()}
            </span>
          </div>
          {vehicle.assignment && (
            <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
              <p className="text-xs text-yellow-800">
                This vehicle is currently assigned to{" "}
                {vehicle.assignment.driver?.fullName}. Unassign before making
                changes.
              </p>
            </div>
          )}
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
          ) : vehicle ? (
            "Update Vehicle"
          ) : (
            "Add Vehicle"
          )}
        </button>
      </div>
    </form>
  );
};

export default VehicleForm;
