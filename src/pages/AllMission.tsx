// pages/AllMission.tsx
import React, { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import axios from "axios";
import MissionTable from "../manager/ManagerTable";
import LiveDashboard from "../Components/LocationTracker/LiveDashboard";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const twTheme = (light: string, dark: string) => `${light} dark:${dark}`;

interface Mission {
  id: string;
  missionTitle?: string;
  email?: string;
  status?: string;
  jobPosition?: string;
  fullName?: string;
  paymentStatus?: string;
  updatedAt?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

const AllMission: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [loading, setLoading] = useState(true);
  const [showDashboard, setShowDashboard] = useState(false);

  const statusOptions = [
    "All Status",
    "manager_approved",
    "financial_approved",
    "completed",
    "rejected",
  ];

  const fetchMissions = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${API_BASE_URL}/missions/manager`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMissions(res.data.data || []);
    } catch (err) {
      console.error("Error fetching missions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissions();
  }, []);

  const mappedMissions = missions.map((m) => ({
    id: m.id,
    missionName: m.missionTitle || "N/A",
    email: m.email || "N/A",
    status: m.status || "N/A",
    plan: m.jobPosition || "N/A",
    manager: m.fullName || "N/A",
    payment: m.paymentStatus || "N/A",
    lastActivity: m.updatedAt
      ? new Date(m.updatedAt).toLocaleDateString()
      : "N/A",
    description: m.description || "No description provided",
    startDate: m.startDate ? new Date(m.startDate).toLocaleDateString() : "N/A",
    endDate: m.endDate ? new Date(m.endDate).toLocaleDateString() : "N/A",
  }));

  const filteredMissions = mappedMissions.filter((m) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      m.missionName.toLowerCase().includes(query) ||
      m.manager.toLowerCase().includes(query) ||
      m.plan.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All Status" ||
      m.status.toLowerCase() === statusFilter.toLowerCase();

    const isNotPending = m.status.toLowerCase() !== "pending";

    return matchesSearch && matchesStatus && isNotPending;
  });

  return (
    <>
      <main className={`min-h-screen px-4 ${twTheme("", "bg-gray-900")}`}>
        <div className="w-full max-w-5xl mx-auto bg-white rounded-2xl mt-2 overflow-x-auto">
          
          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-2 items-center justify-center p-4">
            
            {/* Live Dashboard Button */}
            <button
              onClick={() => setShowDashboard(true)}
              className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 flex items-center gap-2"
            >
              🗺️ Live Dashboard
            </button>

            {/* Search Input */}
            <div className="flex-1 w-full sm:w-auto flex gap-2 items-center bg-white rounded-xl border border-gray-300 shadow-sm py-1 px-2">
              <FiSearch className="text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-8 text-gray-700 placeholder-gray-400 focus:outline-none"
                placeholder="Search by title, manager, or job position"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border border-gray-300 shadow-sm bg-white cursor-pointer text-gray-700"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Missions Table */}
          {loading ? (
            <p className="text-gray-500 p-4">Loading missions...</p>
          ) : (
            <MissionTable data={filteredMissions} />
          )}
        </div>
      </main>

      {/* Live Dashboard */}
      {showDashboard && (
        <LiveDashboard onClose={() => setShowDashboard(false)} />
      )}
    </>
  );
};

export default AllMission;