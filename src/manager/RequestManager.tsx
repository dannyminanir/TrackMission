import React, { useState, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { PiBagSimple } from "react-icons/pi";
import { IoLocationOutline } from "react-icons/io5";
import { BsCalendar2Event } from "react-icons/bs";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { FaCheck } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// --------------------
// Reusable Card
// --------------------
type MissionStatus = "pending" | "approved" | "rejected";

interface MissionCardProps {
  initials: string;
  name: string;
  role: string;
  title: string;
  location: string;
  dateRange: string;
  status: MissionStatus;
  onApprove?: () => void;
  onReject?: () => void;
  onDetails?: () => void;
}

const MissionCard: React.FC<MissionCardProps> = ({
  initials,
  name,
  role,
  title,
  location,
  dateRange,
  status,
  onApprove,
  onReject,
  onDetails,
}) => {
  const statusStyles: Record<MissionStatus, string> = {
    pending: "text-yellow-600 border border-yellow-600 bg-yellow-100",
    approved: "text-white bg-accent-800 border border-accent-400",
    rejected: "text-red-600 border border-red-600 bg-red-50",
  };

  return (
    <li className="max-w-md mx-auto grid md:w-[320px] lg:w-[450px]  rounded-xl shadow-md overflow-hidden m-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="h-12 w-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
              {initials}
            </div>
          </div>
          <div className="ml-4">
            <div className="text-xl font-bold text-gray-900">{name}</div>
            <p className="text-gray-500">{role}</p>
          </div>
        </div>
        <div
          className={`px-3 py-1 text-sm font-semibold rounded-full ${statusStyles[status]}`}
        >
          {status}
        </div>
      </div>

      {/* Details */}
      <div className="mt-6 space-y-4">
        <div className="flex items-center">
          <PiBagSimple size={25} />
          <p className="ml-3 text-gray-700">{title}</p>
        </div>
        <div className="flex items-center">
          <IoLocationOutline size={25} />
          <p className="ml-3 text-gray-700">{location}</p>
        </div>
        <div className="flex items-center">
          <BsCalendar2Event size={25} />
          <p className="ml-3 text-gray-700">{dateRange}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-between space-x-4">
        <button
          onClick={onDetails}
          className="flex-1 gap-2 flex items-center justify-center px-10 py-2 border border-gray-300 rounded-2xl shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <MdOutlineRemoveRedEye size={25} />
          Details
        </button>

        {status === "pending" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onApprove}
              className="flex-1 gap-2 flex items-center justify-center px-4 py-2 rounded-2xl shadow-sm text-sm font-medium text-white bg-accent-600"
            >
              <FaCheck size={20} />
              Approve
            </button>
            <button
              onClick={onReject}
              className="flex-1 gap-2 flex items-center justify-center px-4 py-2 rounded-2xl shadow-sm text-sm font-medium text-red-600"
            >
              <RxCross2 size={20} />
              Reject
            </button>
          </div>
        )}
      </div>
    </li>
  );
};

// --------------------
// Main Page
// --------------------
const RequestManager: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [missions, setMissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMissions = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${API_BASE_URL}/missions/manager`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Filter for pending missions only
      const pendingMissions = (res.data.data || []).filter(
        (m: any) => m.status === "pending"
      );
      setMissions(pendingMissions);
    } catch (err) {
      console.error("Error fetching missions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissions();
  }, []);

  const handleApprove = async (missionId: string) => {
    if (!window.confirm("Are you sure you want to approve this mission?")) return;
    
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/actions/create`,
        { 
          missionId: missionId,
          action: "Approve",
          comment: "Approved by manager"
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      if (response.status === 201) {
        alert("Mission approved successfully!");
        // Refresh the list
        await fetchMissions();
      }
    } catch (error: any) {
      console.error("Error approving mission:", error);
      const errorMessage = error.response?.data?.message || "Failed to approve mission. Please try again.";
      alert(errorMessage);
    }
  };

  const handleReject = async (missionId: string) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (!reason) return; // User cancelled
    
    if (!window.confirm("Are you sure you want to reject this mission?")) return;
    
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/actions/create`,
        { 
          missionId: missionId,
          action: "Reject",
          comment: reason
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      if (response.status === 201) {
        alert("Mission rejected successfully!");
        // Refresh the list
        await fetchMissions();
      }
    } catch (error: any) {
      console.error("Error rejecting mission:", error);
      const errorMessage = error.response?.data?.message || "Failed to reject mission. Please try again.";
      alert(errorMessage);
    }
  };

  const filteredMissions = missions.filter((m) =>
    m.missionTitle?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#E6EAF5] pr-5">
      <div className="py-2 mt-5 bg-gradient-to-l from-accent-10 rounded-md to-primaryColor-50">
        <h1 className="font-bold text-2xl text-center">Requests</h1>
      </div>

      {/* Search Box */}
      <div className="relative mb-4 mt-10 flex justify-center">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-400 p-2 pl-10 rounded w-1/2 max-sm:w-10/12 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder=""
        />
        {searchTerm === "" && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-black flex items-center pointer-events-none">
            <FiSearch className="mr-2" />
            <span>Search missions...</span>
          </div>
        )}
      </div>

      {/* Mission Cards */}
      {loading ? (
        <p className="text-center text-black">Loading...</p>
      ) : (
        <ul className="grid grid-cols-2 gap-[30px] mt-5 items-center w-full">
          {filteredMissions.length > 0 ? (
            filteredMissions.map((m, idx) => (
              <MissionCard
                key={idx}
                initials={m.fullName ? m.fullName.charAt(0).toUpperCase() : "U"}
                name={m.fullName || "Unknown"}
                role={m.jobPosition || "Employee"}
                title={m.missionTitle || "No Title"}
                location={m.location || "Unknown"}
                dateRange={`${m.startDate ? new Date(m.startDate).toLocaleDateString() : ""} - ${m.endDate ? new Date(m.endDate).toLocaleDateString() : ""}`}
                status={(m.status as MissionStatus) || "pending"}
                onApprove={() => handleApprove(m.id)}
                onReject={() => handleReject(m.id)}
                onDetails={() => console.log("Details", m.id)}
              />
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-2">
              No pending missions found
            </p>
          )}
        </ul>
      )}
    </div>
  );
};

export default RequestManager;
