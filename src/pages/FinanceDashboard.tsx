import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import FinanceSidebar from "../Components/Finance/FinanceSidebar";
import Budget from "../Components/Finance/Budget";
import SpendingsChart from "../Components/Finance/Spendings";
import MissionTrends from "../Components/Finance/MissionTrends";
import BudgetAlerts from "../Components/Finance/BudgetAlerts";
import HeaderFin from "../Components/Finance/HeaderFin";
import MissionStatusList from "../Components/Finance/MissionStatusList";
import AIAnalytics from "../Components/Finance/AIanalytics";
import ExpenseComparison from "../Components/Finance/ExpenseComparison";



const twTheme = (light: string, dark: string) => `${light} dark:${dark}`;

const FinanceDashboard: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <HeaderFin onMenuClick={() => setMenuOpen(true)} />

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
                to="/finance"
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/profileFina"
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
                  to="/approved"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Approved Missions
                </Link>
                <Link
                  to="/funding"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Funding Assignments
                </Link>
                <Link
                  to="/finance/expenses"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Expense Approvals
                </Link>
                <Link
                  to="/ongoing"
                  className="block px-3 py-2 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setMenuOpen(false)}
                >
                  Ongoing Missions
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
        <div className="hidden md:block">
          <FinanceSidebar />
        </div>

        <main
          className={`flex-1 px-4 py-4 ${twTheme("", "bg-gray-900")}`}
        >
                <div className="max-w-7xl mx-auto space-y-6">
                  <Budget />

                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="w-full lg:w-1/3">
                      <SpendingsChart />
                    </div>
                    <div className="w-full lg:w-1/3">
                      <MissionTrends />
                    </div>
                    <div className="w-full lg:w-1/3">
                      <BudgetAlerts />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                    <div>
                      <MissionStatusList />
                    </div>
                    <div className="rounded-2xl">
                      <AIAnalytics />
                    </div>
                  </div>

                  <div className="mt-4">
                    <ExpenseComparison />
                  </div>
                </div>
              </main>
            </div>
        </>
    );
};

export default FinanceDashboard;
