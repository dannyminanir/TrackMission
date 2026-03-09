import React, { useEffect, useState } from "react";
import HeaderFin from "./HeaderFin";
import FinanceSidebar from "./FinanceSidebar";
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaDollarSign } from "react-icons/fa";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
interface Mission {
  id: string;
  missionTitle: string;
  fullName: string;
  jobPosition: string;
  location: string;
  startDate: string;
  endDate: string;
  status: string;
}

const OngoingMissions: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchOngoingMissions();
  }, []);

  const fetchOngoingMissions = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/missions/finance-manager`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok && data.data) {
        // Filter for ongoing missions: financial_approved status and end date hasn't passed
        const now = new Date();
        const ongoing = data.data.filter((mission: Mission) => {
          const endDate = new Date(mission.endDate);
          return mission.status === "financial_approved" && endDate >= now;
        });
        setMissions(ongoing);
      }
    } catch (error) {
      console.error("Error fetching ongoing missions:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (startDate: string, endDate: string) => {
    const now = new Date().getTime();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    return Math.round(((now - start) / (end - start)) * 100);
  };

  const calculateDaysElapsed = (startDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotalDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const filteredMissions = missions.filter((mission) =>
    mission.missionTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mission.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mission.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    return "bg-green-50 text-green-600 border border-green-400";
  };

  return (
    <div className="flex min-h-screen bg-[#E6EAF5] w-full">
      <FinanceSidebar />
      <HeaderFin />
      <div className="flex-1 flex flex-col mt-20 ml-65">
        

        {/* Header Title */}
        <div className="px-8 mt-6">
          <h1 className="bg-gradient-to-r from-primaryColor-10 to-accent-10 text-lg w-full font-semibold text-black px-5 py-3 rounded-xl shadow inline-block">
            Ongoing Missions
          </h1>
        </div>
        {/* <div className="px-8 mt-6">
          <h1 className="bg-gradient-to-r from-primaryColor-10 to-accent-10 text-lg w-full font-semibold text-black px-5 py-3 rounded-xl shadow inline-block">
            Ongoing Missions
          </h1>
        </div>

        Search + Filters
        <div className="px-8 mt-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center bg-white rounded-xl border border-gray-200 px-4 py-2 w-full sm:w-96 shadow-sm">
            <FaSearch className="text-gray-400 mr-2 text-sm" />
            <input
              type="text"
              placeholder="Search"
              className="w-full outline-none text-sm text-gray-600 bg-transparent"
            />
          </div>

          <select className="bg-white border border-gray-200 shadow-sm rounded-xl px-3 py-2 text-sm text-gray-600">
            <option>All Status</option>
            <option>On Track</option>
            <option>Over Budget</option>
          </select>

          <select className="bg-white border border-gray-200 shadow-sm rounded-xl px-3 py-2 text-sm text-gray-600">
            <option>All Departments</option>
            <option>Marketing</option>
            <option>Finance</option>
            <option>IT</option>
          </select>
        </div> */}
<div className="px-8 mt-6 bg-white rounded-2xl p-3 lg:ml-8 mr-7 flex gap-5 justify-between items-center">
          <div className="flex items-center border border-gray-400 bg-blue-50 rounded-xl shadow px-3 w-full sm:w-96">
            <FaSearch className="text-gray-400 " />
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 outline-none text-sm text-gray-600 bg-transparent"
            />
          </div>

         <div className="flex gap-5">
             <select className="bg-blue-50 border border-gray-400 shadow rounded-xl px-3 py-2 text-sm text-gray-600">
            <option>All Status</option>
            <option>Approved</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>Pending Review</option>
          </select>

          <select className="bg-blue-50 border border-gray-400 shadow rounded-xl px-3 py-2 text-sm text-gray-600">
            <option>All Departments</option>
            <option>Sales</option>
            <option>Finance</option>
            <option>IT</option>
          </select>
         </div>
        </div>
        {/* Missions Grid */}
        <div className="px-8 mt-8 grid sm:grid-cols-2 gap-6 pb-10">
          {loading ? (
            <div className="col-span-2 flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredMissions.length === 0 ? (
            <div className="col-span-2 text-center text-gray-400 py-6 bg-white rounded-xl">
              No ongoing missions found.
            </div>
          ) : (
            filteredMissions.map((m) => {
              const progressPercent = calculateProgress(m.startDate, m.endDate);
              const daysElapsed = calculateDaysElapsed(m.startDate);
              const totalDays = calculateTotalDays(m.startDate, m.endDate);
              
              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl shadow border border-gray-200 p-5 hover:shadow-md transition"
                >
                  {/* Header: Avatar + Name + Status */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        {m.fullName.split(" ")[0]?.[0] || ""}
                        {m.fullName.split(" ")[1]?.[0] || ""}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{m.fullName}</h3>
                        <p className="text-sm text-gray-500">{m.jobPosition}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full ${getStatusColor(
                        "On Track"
                      )}`}
                    >
                      On Track
                    </span>
                  </div>

                  {/* Mission Info */}
                  <div className="mt-4 space-y-1 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt className="text-gray-500 text-xs" />
                      <span>{m.missionTitle} - {m.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaCalendarAlt className="text-gray-500 text-xs" />
                      <span>
                        {new Date(m.startDate).toLocaleDateString()} - {new Date(m.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bars */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Mission Progress</span>
                      <span>Day {daysElapsed} of {totalDays}</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-1.5 bg-blue-600 rounded-full"
                        style={{ width: `${progressPercent}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex justify-end items-center border-t pt-3">
                    <button className="text-sm font-medium text-blue-600 border border-blue-500 rounded-lg px-4 py-1 hover:bg-blue-50">
                      View Details
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default OngoingMissions;
