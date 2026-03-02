import React, { useState } from "react";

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


    return (
        <>
            <HeaderFin />
            <div
              className={`flex mt-20 min-h-screen ${twTheme(
                "bg-[#E6EAF5]",
                "bg-gray-900"
              )}`}
            >
              <FinanceSidebar />

              <main
                className={`flex-1 px-4 py-4 ${twTheme(
                  "",
                  "bg-gray-900"
                )}`}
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
