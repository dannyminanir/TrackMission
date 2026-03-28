import React, { useEffect, useState } from "react";
import HeaderFin from "./HeaderFin";
import FinanceSidebar from "./FinanceSidebar";
import { FaSearch } from "react-icons/fa";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Expense {
  id: string;
  missionId: string;
  userId: string;
  date: string;
  accommodationFile?: string;
  mealsFile?: string;
  transportFile?: string;
  description?: string;
  accommodationAmount?: number;
  mealsAmount?: number;
  transportAmount?: number;
  totalAmount?: number;
  status: string;
  statusChangeComment?: string;
  createdAt: string;
}

const ExpenseApprovals: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchExpenses();
  }, []);

  const getBaseUrlWithoutApi = () => {
    if (!API_BASE_URL) return "";
    return API_BASE_URL.replace(/\/api\/?$/, "");
  };

  const getFileUrl = (filePath?: string) => {
    if (!filePath) return "#";

    if (/^https?:\/\//i.test(filePath)) {
      return filePath.replace("/api/uploads/", "/uploads/");
    }

    const cleanBaseUrl = getBaseUrlWithoutApi();
    const cleanPath = filePath
      .replace(/^\/+/, "")
      .replace(/^api\/+/, "")
      .replace(/^api\\+/, "")
      .replace(/\\/g, "/");

    return `${cleanBaseUrl}/${cleanPath}`;
  };

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/expenselogs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setExpenses(data.data || []);
      } else {
        console.error("Failed to fetch expenses:", data);
        alert(`Failed to fetch expenses: ${data.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
      alert("Error fetching expenses. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/expenselog/status/${expenseId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "accepted" }),
      });

      if (response.ok) {
        await fetchExpenses();
      } else {
        const data = await response.json();
        alert(`Failed to approve: ${data.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error approving expense:", error);
      alert("Failed to approve expense. Please try again.");
    }
  };

  const handleReject = async (expenseId: string) => {
    const comment = prompt("Please provide a reason for rejection:");
    if (!comment) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/expenselog/status/${expenseId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "rejected",
          statusChangeComment: comment,
        }),
      });

      if (response.ok) {
        await fetchExpenses();
      } else {
        const data = await response.json();
        alert(`Failed to reject: ${data.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error rejecting expense:", error);
      alert("Failed to reject expense. Please try again.");
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-orange-50 text-orange-500 border border-orange-300";
      case "accepted":
        return "bg-green-50 text-green-600 border border-green-300";
      case "rejected":
        return "bg-red-50 text-red-500 border border-red-300";
      default:
        return "bg-gray-100 text-gray-600 border border-gray-200";
    }
  };

  const filteredExpenses = expenses.filter((expense) => {
    const normalizedStatus = expense.status?.toLowerCase();

    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Approved" && normalizedStatus === "accepted") ||
      (activeTab === "Rejected" && normalizedStatus === "rejected") ||
      (activeTab === "Pending" && normalizedStatus === "pending");

    const matchesSearch =
      (expense.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.missionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.userId.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const pendingCount = expenses.filter((e) => e.status?.toLowerCase() === "pending").length;
  const approvedCount = expenses.filter((e) => e.status?.toLowerCase() === "accepted").length;
  const rejectedCount = expenses.filter((e) => e.status?.toLowerCase() === "rejected").length;

  return (
    <div className="flex min-h-screen bg-[#E6EAF5] w-full">
      <FinanceSidebar />
      <HeaderFin />

      <div className="flex-1 flex flex-col mt-20 ml-65">
        <div className="px-8 mt-6">
          <h1 className="bg-gradient-to-r from-primaryColor-10 to-accent-10 text-lg w-full font-semibold text-black px-5 py-3 rounded-xl shadow inline-block">
            Expense Approvals
          </h1>
        </div>

        <div className="px-8 mt-6 flex flex-wrap items-center gap-4 bg-white p-3 rounded-xl mr-8 ml-8">
          <div className="flex items-center bg-blue-50 rounded-xl shadow px-3 sm:w-96">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 outline-none text-sm text-gray-600 bg-transparent"
            />
          </div>
        </div>

        <div className="bg-white mt-4 mr-8 ml-8 gap-1 rounded-xl">
          <div className="px-8 mt-5 flex flex-wrap gap-20">
            {[
              { name: "All", count: expenses.length },
              { name: "Pending", count: pendingCount },
              { name: "Approved", count: approvedCount },
              { name: "Rejected", count: rejectedCount },
            ].map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`py-2 rounded-xl font-medium text-sm ${
                  activeTab === tab.name
                    ? "bg-blue-600 w-30 text-white px-4"
                    : "text-gray-600"
                }`}
              >
                {tab.name}({tab.count})
              </button>
            ))}
          </div>
        </div>

        <div className="px-8 mt-6 space-y-3 pb-8">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="text-center text-gray-400 py-6 bg-white rounded-xl">
              No expenses found.
            </div>
          ) : (
            filteredExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex justify-between items-center bg-white shadow-sm rounded-xl border border-gray-100 px-5 py-4 hover:shadow-md transition"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-800">Expense Log</div>

                  <div className="text-sm text-gray-600 mt-1">
                    {expense.description || "No description"}
                  </div>

                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(expense.date).toLocaleDateString()}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-3">
                    {expense.accommodationFile && (
                      <a
                        href={getFileUrl(expense.accommodationFile)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Accommodation (RWF {(expense.accommodationAmount || 0).toLocaleString()})
                      </a>
                    )}

                    {expense.mealsFile && (
                      <a
                        href={getFileUrl(expense.mealsFile)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Meals (RWF {(expense.mealsAmount || 0).toLocaleString()})
                      </a>
                    )}

                    {expense.transportFile && (
                      <a
                        href={getFileUrl(expense.transportFile)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Transport (RWF {(expense.transportAmount || 0).toLocaleString()})
                      </a>
                    )}
                  </div>

                  {expense.statusChangeComment && expense.status.toLowerCase() === "rejected" && (
                    <div className="text-xs text-red-500 mt-2">
                      Reason: {expense.statusChangeComment}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right mr-4">
                    <div className="text-xl font-bold text-blue-600">
                      RWF {(expense.totalAmount || 0).toLocaleString()}
                    </div>

                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-1 ${getStatusStyle(
                        expense.status
                      )}`}
                    >
                      {expense.status}
                    </span>
                  </div>

                  {expense.status.toLowerCase() === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(expense.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition text-sm"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => handleReject(expense.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseApprovals;