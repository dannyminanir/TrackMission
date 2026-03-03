import React, { useState } from "react";

import AdminSidebar from "../Components/Admin/AdminSidebar";

import HeaderAdmin from "../Components/Admin/HeaderAdmin";
import { Outlet, Link, useLocation } from "react-router-dom";


const twTheme = (light: string, dark: string) => `${light} dark:${dark}`;

const AdminDashboard: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <HeaderAdmin onMenuClick={() => setMenuOpen(true)} />

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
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
                to="/admin"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/admin/profileA"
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
                  to="/admin/companies"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  All Companies
                </Link>
                <Link
                  to="/admin/subscriptions"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Billing / Subscription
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
        <div className="hidden md:block">
          <AdminSidebar />
        </div>
        <main className="flex-1 px-4 py-4 md:ml-65">
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
