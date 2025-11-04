import React from "react";
import { FiUser } from "react-icons/fi";
import { VscHome } from "react-icons/vsc";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../../hook/useTheme";
import { GrGroup } from "react-icons/gr";
import { FaFileAlt } from "react-icons/fa";
import { FaChartBar } from "react-icons/fa6";
import { useAuth } from "../../context/AuthContext";
import { MdLogout } from "react-icons/md";

const AdminSidebar: React.FC = () => {
    const { theme } = useTheme();
    const location = useLocation();
    const { logout } = useAuth();
    const navigate = useNavigate();



    const handleLogout = () => {
        logout();
        navigate("/login");
    };
    const twTheme = (light: string, dark: string) =>
        theme === "light" ? light : dark;

    // Sidebar navigation
    const navItems = [
        { icon: VscHome, label: "Dashboard", path: "/admin" },
        // { icon: CiBellOn, label: "Notifications", path: "/notificationsA" },
        { icon: FiUser, label: "Profile", path: "profileA" },
    ];

    // Quick actions (fixed icons)
    const quickActions = [
        { icon: GrGroup, label: "All Companies", path: "companies" },
        { icon: FaFileAlt, label: "Billing/Subscription", path: "subscriptions" },
        { icon: FaChartBar, label: "Analytics", path: "" },

    ];

    return (
        <div className="">
            <aside
                className={`hidden w-57 sm:fixed  top-20 h-full left-0  sm:flex sm:flex-col justify-between shadow-md z-40 overflow-y-auto ${twTheme(
                    "bg-blue-50",
                    "bg-gray-900 text-white"
                )}`}
            >
                <div className=" flex-1 overflow-y-auto p-5">
                    {/* Navigation */}
                    <nav className="space-y-2">
                        {navItems.map(({ icon: Icon, label, path }) => {
                            const isActive = location.pathname === path;
                            return (
                                <Link
                                    key={label}
                                    to={path}
                                    className={`flex items-center text-lg font-bold gap-3 px-3 py-2 rounded-md  transition-colors ${isActive
                                        ? "bg-gray-200 text-black font-bold text-lg"
                                        : twTheme(
                                            "text-gray-700 hover:bg-gray-100",
                                            "text-gray-300 hover:bg-gray-700"
                                        )
                                        }`}
                                >
                                    <Icon size={20} className={isActive ? "text-black" : "text-black"} />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Quick Actions */}
                    <div className="mt-10">
                        <p className="mb-3 ml-10 text-lg font-bold">Quick Actions</p>
                        <div className="space-y-2">
                            {quickActions.map(({ icon: Icon, label, path }) => (
                                <Link
                                    key={label}
                                    to={path}
                                    className="flex items-center gap-2 px-2 py-1 text-sm text-gray-600 hover:text-blue-600"
                                >
                                    <Icon size={18} className="text-black" />
                                    {label}
                                </Link>
                            ))}
                        </div>
                        {/* Logout Button */}
                        <div className="mt-20">
                            <button
                               onClick={handleLogout}
                               className=" bg-accent-600 text-white font-semibold py-2 rounded-2xl w-full flex items-center justify-center gap-2 hover:bg-accent-700 transition"
                             >
                              <MdLogout size={24} /> Logout
                             </button>
                        </div>
                        
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default AdminSidebar;
