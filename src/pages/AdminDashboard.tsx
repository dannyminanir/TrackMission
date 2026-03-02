import React, { useState } from "react";

import AdminSidebar from "../Components/Admin/AdminSidebar";

import HeaderAdmin from "../Components/Admin/HeaderAdmin";
import { Outlet } from "react-router-dom";


const twTheme = (light: string, dark: string) => `${light} dark:${dark}`;

const AdminDashboard: React.FC = () => {


    return (
        <>
            <HeaderAdmin />
            <div
              className={`flex mt-20 min-h-screen ${twTheme(
                "bg-[#E6EAF5]",
                "bg-gray-900"
              )}`}
            >
              <div className="hidden md:block">
                <AdminSidebar />
              </div>
              <main className="flex-1 px-4 py-4 md:ml-0">
                <Outlet />
              </main>
            </div>
        </>
    );
};

export default AdminDashboard;
