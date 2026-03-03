import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import HeaderManager from "../manager/HeaderManager";
import ManagerSideBar from "../manager/ManagerSideBar";

const twTheme = (light: string, dark: string) => {
  return `${light} dark:${dark}`;
};

const ManagerDashboard: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* Header with menu button */}
      <HeaderManager onMenuClick={() => setMenuOpen(true)} />

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 sm:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className={`absolute top-20 left-0 bottom-0 w-64 shadow-xl p-4 ${twTheme(
              "bg-white",
              "bg-gray-900 text-white"
            )}`}
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="space-y-2">
              <Link
                to="/manager"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/manager/profileA"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Profile
              </Link>
            </nav>

            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Quick actions
              </p>
              <div className="space-y-2">
                <Link
                  to="/manager/all"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  All Missions
                </Link>
                <Link
                  to="/manager/team"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Team Management
                </Link>
                <Link
                  to="/manager/requested"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Requests
                </Link>
                <Link
                  to="/manager/reported"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Reports
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className={`flex gap-70 mt-20 min-h-screen ${twTheme(
          "bg-[#E6EAF5]",
          "bg-gray-900"
        )}`}
      >
        {/* Sidebar for large screens */}
        <div className="hidden sm:flex">
          <ManagerSideBar />
        </div>
        <Outlet />
      </div>
    </>
  );
};

export default ManagerDashboard;
