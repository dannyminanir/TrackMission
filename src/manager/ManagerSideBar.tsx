import React, { useEffect, useState } from "react";
import { FiUser, FiFileText, FiList } from "react-icons/fi";
import { VscHome } from "react-icons/vsc";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../hook/useTheme";
import { useAuth } from "../context/AuthContext";
import { RiTeamLine } from "react-icons/ri";
import { MdLogout } from "react-icons/md";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ManagerSidebar: React.FC = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [hasVisitedRequests, setHasVisitedRequests] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const twTheme = (light: string, dark: string) =>
    theme === "light" ? light : dark;

  // Fetch pending missions count
  useEffect(() => {
    const fetchPendingCount = async () => {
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
        const pending = (res.data.data || []).filter(
          (m: any) => m.status === "pending"
        );
        setPendingCount(pending.length);
      } catch (err) {
        console.error("Error fetching pending count:", err);
      }
    };

    fetchPendingCount();
    
    // Poll every 30 seconds for new requests
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Mark as visited when user navigates to requests page
  useEffect(() => {
    if (location.pathname === "/manager/requested") {
      setHasVisitedRequests(true);
    }
  }, [location.pathname]);

  // Sidebar navigation
  const navItems = [
    { icon: VscHome, label: "Dashboard", path: "/manager" },
    { icon: FiUser, label: "Profile", path: "/manager/profileA" },
  ];

  // Quick actions (fixed icons)
  const quickActions = [
    { icon: RiTeamLine, label: "All Mission", path: "/manager/all" },
    { icon: RiTeamLine, label: "Team Management", path: "/manager/team" },
    { icon: FiList, label: "Requests", path: "/manager/requested", badge: pendingCount > 0 && !hasVisitedRequests ? pendingCount : null },
    { icon: FiFileText, label: "Reports", path: "/manager/reported" },
  ];

  return (
    <div className="">
      <aside
        className={`fixed top-20 bottom-0 left-0 w-64 flex flex-col shadow-md z-40 ${twTheme(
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
                  className={`flex items-center text-lg font-bold gap-3 px-3 py-2 rounded-md  transition-colors 
                  ${isActive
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
              {quickActions.map(({ icon: Icon, label, path, badge }) => (
                <Link
                  key={label}
                  to={path}
                  className="flex items-center gap-2 px-2 py-1 text-lg text-gray-600 hover:text-blue-600 relative"
                >
                  <Icon size={18} className="text-black" />
                  {label}
                  {badge && (
                    <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
            <div className="p-5">
              {/* ✅ Proper Logout Button */}
              <button
                onClick={handleLogout}
                className="mt-10 bg-accent-600 text-white font-semibold py-2 rounded-2xl w-full flex items-center justify-center gap-2 hover:bg-accent-700 transition"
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

export default ManagerSidebar;
