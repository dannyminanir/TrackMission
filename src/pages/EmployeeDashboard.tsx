import React from "react";
import { useTheme } from "../hook/useTheme";
import MissionOverview from "../employeeDashboard/MissionOverview";
import RecentActivities from "../employeeDashboard/RecentActivities";
import QuickLinks from "../employeeDashboard/QuickLinks";
import HeaderDash from "../employeeDashboard/HeaderDash";
import Sidebar from "../employeeDashboard/Sidebar";
const EmployeeDashboard: React.FC = () => {
  const { theme } = useTheme();

  // Helper for theme-based classes
  const twTheme = (light: string, dark: string) => (theme === "light" ? light : dark);


  return (
    <div className={`min-h-screen flex flex-col ${twTheme("bg-gray-50", "bg-gray-900")}`}>
    <HeaderDash/>

      {/* Body */}
      <div className="flex flex-1">
      <Sidebar/>

        {/* Main Content */}
        <main className="flex-1 p-6 ml-70 mt-20">
          {/* Overview */}
          <div className="mb-6 ">
            <h1 className={`font-bold bg-gradient-to-b from-primaryColor-200 p-3 rounded-lg to-green-200 mb-4 text-xl  ${twTheme("text-black", "text-white")}`}>
              Here's your mission request overview
            </h1>
            <MissionOverview />
          </div>

          {/* Grid Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentActivities />
            <QuickLinks />
          </div>
        </main>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
