
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const chartData = [
  { month: "Jan", missions: 5 },
  { month: "Feb", missions: 12 },
  { month: "Mar", missions: 8 },
  { month: "Apr", missions: 15 },
  { month: "May", missions: 9 },
];

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-700 text-white flex flex-col fixed top-0 bottom-0 left-0">
        <div className="p-6 text-2xl font-bold border-b border-blue-600">
          UNILAK Admin
        </div>

        <nav className="flex-1 p-4 space-y-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => navigate("/mission")}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            📝 Missions
          </button>
          <button
            onClick={() => navigate("/users")}
            className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            👥 Users
          </button>
        </nav>

        <div className="p-4 border-t border-blue-600">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 ml-64 flex flex-col">
        {/* Navbar */}
        <header className="h-16 bg-white shadow flex justify-between items-center px-6 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Welcome, Admin 👋</span>
            <img
              src="danny1.jpg"
              alt="Admin Avatar"
              className="w-10 h-10 rounded-full border"
            />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 mt-16 bg-gray-100">
          {/* Stats */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
              <h2 className="text-lg font-semibold text-gray-600">Total Missions</h2>
              <p className="mt-2 text-3xl font-bold text-blue-600">49</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
              <h2 className="text-lg font-semibold text-gray-600">Approved Missions</h2>
              <p className="mt-2 text-3xl font-bold text-green-600">34</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
              <h2 className="text-lg font-semibold text-gray-600">Pending Requests</h2>
              <p className="mt-2 text-3xl font-bold text-yellow-600">15</p>
            </div>
          </section>

          {/* Chart */}
          <section className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">
              Missions Overview
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="missions" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
