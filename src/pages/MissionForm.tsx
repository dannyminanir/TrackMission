// src/components/MissionForm.tsx
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import api from "../api/api";
import HeaderDash from "../employeeDashboard/HeaderDash";
import Sidebar from "../employeeDashboard/Sidebar";

type MissionFormData = {
  issuedTo: string;
  function: string;
  department: string;
  purpose: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  durationDays: number;
  durationNights: number;
  transport: string;
};

const MissionForm: React.FC = () => {
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MissionFormData>();

  const formatDateTime = (dateTime: string) =>
    dateTime ? `${dateTime}:00` : null;

  const onSubmit = async (data: MissionFormData) => {
    try {
      const payload = {
        ...data,
        departureDate: formatDateTime(data.departureDate),
        returnDate: formatDateTime(data.returnDate),
      };

      await api.post("/missions", payload);
      alert("✅ Mission Authorization Submitted Successfully!");
      reset();
    } catch (error) {
      alert("❌ Failed to submit mission. Please try again.");
    }
  };

  const departureDate = watch("departureDate");

  return (
    <div className="flex  min-h-screen bg-gray-100">
      <Sidebar/>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black bg-opacity-40 z-30 md:hidden"
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col ml-0 md:ml-64">
       <HeaderDash/>

        {/* Form */}
        <main className="flex-1 mt-20 overflow-y-auto p-4 md:p-8">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 bg-white shadow-xl rounded-2xl p-6 md:p-8"
          >
            {/* Issued To */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Issued To
              </label>
              <input
                {...register("issuedTo", { required: "Issued To is required" })}
                className={`w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.issuedTo ? "border-red-500" : ""
                }`}
                placeholder="Enter full name"
              />
              {errors.issuedTo && (
                <p className="text-red-500 text-sm">{errors.issuedTo.message}</p>
              )}
            </div>

            {/* Function & Department */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Function
                </label>
                <input
                  {...register("function", {
                    required: "Function is required",
                  })}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Lecturer"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Department
                </label>
                <input
                  {...register("department", {
                    required: "Department is required",
                  })}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. IT Department"
                />
              </div>
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Purpose of the Mission
              </label>
              <textarea
                {...register("purpose", { required: "Purpose is required" })}
                className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Enter purpose..."
              />
            </div>

            {/* Destination & Transport */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Destination
                </label>
                <input
                  {...register("destination", {
                    required: "Destination is required",
                  })}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Kigali"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Means of Transport
                </label>
                <select
                  {...register("transport")}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="UNILAK">UNILAK</option>
                  <option value="PRIVATE">Private</option>
                  <option value="PUBLIC">Public Vehicle</option>
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Departure Date & Time
                </label>
                <input
                  type="datetime-local"
                  {...register("departureDate", {
                    required: "Departure Date is required",
                  })}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Return Date & Time
                </label>
                <input
                  type="datetime-local"
                  {...register("returnDate", {
                    required: "Return Date is required",
                    validate: (value) =>
                      !departureDate ||
                      value >= departureDate ||
                      "Return Date must be after Departure Date",
                  })}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  {...register("durationDays")}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Duration (Nights)
                </label>
                <input
                  type="number"
                  {...register("durationNights")}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="text-center pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
              >
                {isSubmitting ? "Submitting..." : "Submit Mission Authorization"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default MissionForm;
