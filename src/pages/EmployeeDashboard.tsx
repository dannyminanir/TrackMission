import React, { useEffect, useState } from "react";
import Header from "../Components/HeaderDash";
import Sidebar from "../Components/Dashboard/Sidebar";
import { Outlet, useLocation, Link } from "react-router-dom";

const twTheme = (light: string, dark: string) => {
  return `${light} dark:${dark}`;
};

const Dashboard: React.FC = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    console.log("Dashboard - Current path:", location.pathname);
  }, [location.pathname]);

  return (
    <>
      <Header onMenuClick={() => setMenuOpen(true)} />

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
                to="/employee"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/employee/notifications"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Notifications
              </Link>
              <Link
                to="/employee/profileA"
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
                  to="/employee/request"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  New Mission Request
                </Link>
                <Link
                  to="/employee/requestList"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Request List / Tracking
                </Link>
                <Link
                  to="/employee/expenses"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Expense Logging
                </Link>
                <Link
                  to="/employee/report"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Mission Reporting
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      <div
        className={`flex mt-20 min-h-screen ${twTheme(
          "bg-[#E6EAF5]",
          "bg-gray-900"
        )}`}
      >
        {/* Desktop sidebar */}
        <div className="hidden sm:block">
          <Sidebar />
        </div>

        {/* Main content area */}
        <main className="flex-1 p-2 overflow-y-auto sm:ml-64">
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default Dashboard;