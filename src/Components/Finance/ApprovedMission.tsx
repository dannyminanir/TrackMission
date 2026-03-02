import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/store";
import {
  fetchFinanceManagerMissions,
  approveMissionByFinance,
  rejectMissionByFinance,
  deleteMission,
} from "../../redux/EmployeeRedux/EmpMissions";
import HeaderFin from "./HeaderFin";
import FinanceSidebar from "./FinanceSidebar";
import { FaSearch, FaEye, FaTrash, FaFilePdf } from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ApprovedMission: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { missions, loading, error } = useSelector(
    (state: RootState) => state.EmployeeMissions
  );

  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [financeData, setFinanceData] = useState({
    accommodationAmount: 0,
    transportAmount: 0,
    dailyAllowanceAmount: 0,
    comment: "",
  });

  useEffect(() => {
    dispatch(fetchFinanceManagerMissions());
  }, [dispatch]);

  const handleView = (mission: any) => {
    setSelectedMission(mission);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this mission?")) {
      dispatch(deleteMission(id)).then(() =>
        dispatch(fetchFinanceManagerMissions())
      );
    }
  };

const handleApproveSubmit = () => {
  if (!selectedMission?.actionId) {
    console.error("No actionId found for this mission!");
    alert("This mission has no previous action — cannot approve yet.");
    return;
  }

  dispatch(
    approveMissionByFinance({
      actionId: selectedMission.actionId, // ✅ use flattened field
      ...financeData,
    })
  ).then(() => {
    setShowApproveModal(false);
    setShowModal(false);
    dispatch(fetchFinanceManagerMissions());
  });
};


  const handleReject = () => {
    if (!selectedMission) return;
    dispatch(rejectMissionByFinance(selectedMission.id)).then(() => {
      setShowRejectConfirm(false);
      setShowModal(false);
      dispatch(fetchFinanceManagerMissions());
    });
  };

  // Filter missions
  const filteredMissions = missions.filter((m: any) => {
    const matchesSearch = 
      m.missionTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "All" || m.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Check if any filter is active
  const hasActiveFilter = searchTerm.trim() !== "" || statusFilter !== "All";

  // Export to PDF - Direct Download
  const exportToPDF = (missionsToExport: any[], filename: string) => {
    if (missionsToExport.length === 0) {
      alert("No missions to export!");
      return;
    }

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text('Approved Missions Report', 14, 20);
    
    // Add generation date
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28);
    
    // Prepare table data
    const tableData = missionsToExport.map(m => [
      m.user?.fullName || "—",
      m.jobPosition || "—",
      m.missionTitle,
      m.location,
      m.status,
      new Date(m.startDate).toLocaleDateString(),
      new Date(m.endDate).toLocaleDateString(),
      m.totalAmount ? `${m.totalAmount.toLocaleString()} RWF` : "—"
    ]);
    
    // Add table using autoTable
    autoTable(doc, {
      head: [['Employee', 'Position', 'Mission Title', 'Location', 'Status', 'Start Date', 'End Date', 'Budget']],
      body: tableData,
      startY: 35,
      styles: { 
        fontSize: 8,
        cellPadding: 2
      },
      headStyles: { 
        fillColor: [76, 175, 80],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      margin: { top: 35 }
    });
    
    // Download the PDF
    doc.save(filename);
  };

  const handlePrintFiltered = () => {
    exportToPDF(filteredMissions, 'filtered-missions-report.pdf');
  };

  const handlePrintAll = () => {
    exportToPDF(missions, 'all-missions-report.pdf');
  };

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "manager_approved":
        return "bg-blue-100 text-blue-600";
      case "financial_approved":
        return "bg-green-100 text-green-600";
      case "rejected":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="flex min-h-screen bg-[#E6EAF5] w-full">
      <FinanceSidebar />
      <div className="flex-1 flex flex-col mt-20 ml-65">
        <HeaderFin />

        <div className="px-8 mt-6">
          <h1 className="bg-gradient-to-r w-full from-primaryColor-10 to-accent-10 text-lg font-semibold text-black px-5 py-3 rounded-xl shadow inline-block">
            Approved Missions
          </h1>
        </div>

        <div className="px-8 mt-6 bg-white rounded-2xl p-3 lg:ml-8 mr-7">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            {/* Search */}
            <div className="flex items-center border border-gray-400 bg-blue-50 rounded-xl shadow px-3 w-full sm:w-96">
              <FaSearch className="text-gray-400" />
              <input
                type="text"
                placeholder="Search missions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2 outline-none text-sm text-gray-600 bg-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-400 rounded-xl px-4 py-2 text-sm"
            >
              <option value="All">All Status</option>
              <option value="manager_approved">Manager Approved</option>
              <option value="financial_approved">Financial Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* PDF Export Buttons */}
            <div className="flex gap-2">
              {hasActiveFilter && (
                <button
                  onClick={handlePrintFiltered}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition text-sm"
                >
                  <FaFilePdf />
                  Download Filtered
                </button>
              )}
              <button
                onClick={handlePrintAll}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700 transition text-sm"
              >
                <FaFilePdf />
                Download All
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-xl mx-8 mt-6 p-4">
          <h2 className="text-gray-800 font-semibold mb-4">Missions</h2>

          {loading && (
            <div className="text-center text-gray-400 py-6">Loading missions...</div>
          )}
          {error && <div className="text-center text-red-500 py-6">{error}</div>}

          {!loading && filteredMissions && filteredMissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-600">
                <thead className="border-b text-gray-500">
                  <tr>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Position</th>
                    <th className="py-3 px-4">Mission Title</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Budget</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMissions.map((m: any, i: number) => (
                    <tr
                      key={i}
                      className="border-b last:border-none hover:bg-gray-50 transition"
                    >
                      <td className="py-3 px-4">
                        <div>
                          <span className="font-medium text-sm text-gray-800">
                            {m.user?.fullName || "—"}
                          </span>
                          <div className="text-xs text-gray-400">
                            {m.jobPosition || "—"}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">{m.jobPosition || "—"}</td>
                      <td className="py-3 px-4">{m.missionTitle}</td>
                      <td className="py-3 px-4">{m.location}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                            m.status
                          )}`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {new Date(m.startDate).toLocaleDateString()} -{" "}
                        {new Date(m.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        {m.totalAmount ? `${m.totalAmount.toLocaleString()} RWF` : "—"}
                      </td>
                      <td className="py-3 px-4 text-right flex gap-3 justify-end">
                        <button
                          onClick={() => handleView(m)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            !loading && (
              <div className="text-center text-gray-400 py-6">
                No missions found.
              </div>
            )
          )}
        </div>
      </div>

      {/* 🔍 Mission Details Modal */}
      {showModal && selectedMission && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-[90%] max-w-2xl p-6 relative">
            <h2 className="text-lg font-semibold mb-4">
              Mission Details - {selectedMission.missionTitle}
            </h2>
            <div className="space-y-2 text-sm">
              <p><strong>Employee:</strong> {selectedMission.user?.fullName}</p>
              <p><strong>Position:</strong> {selectedMission.jobPosition}</p>
              <p><strong>Location:</strong> {selectedMission.location}</p>
              <p><strong>Status:</strong> {selectedMission.status}</p>
              <p><strong>Description:</strong> {selectedMission.missionDescription}</p>
              <p>
                <strong>Duration:</strong>{" "}
                {new Date(selectedMission.startDate).toLocaleDateString()} -{" "}
                {new Date(selectedMission.endDate).toLocaleDateString()}
              </p>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              {selectedMission.status === "manager_approved" && (
                <>
                  <button
                    onClick={() => setShowApproveModal(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setShowRejectConfirm(true)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                  >
                    Reject
                  </button>
                </>
              )}
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Approve Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-lg">
            <h2 className="text-lg font-semibold mb-4">Approve Mission</h2>
            <div className="space-y-3">
              Accommodation Amount
              <input
              
                type="number"
                placeholder="Accommodation Amount"
                value={financeData.accommodationAmount}
                onChange={(e) =>
                  setFinanceData({ ...financeData, accommodationAmount: +e.target.value })
                }
                className="w-full border p-2 rounded"
              />
              Transport Amount
              <input
                type="number"
                placeholder="Transport Amount"
                value={financeData.transportAmount}
                onChange={(e) =>
                  setFinanceData({ ...financeData, transportAmount: +e.target.value })
                }
                className="w-full border p-2 rounded"
              />
              Daily Allowance Amount
              <input
                type="number"
                placeholder="Daily Allowance Amount"
                value={financeData.dailyAllowanceAmount}
                onChange={(e) =>
                  setFinanceData({ ...financeData, dailyAllowanceAmount: +e.target.value })
                }
                className="w-full border p-2 rounded"
              />
              Comment
              <textarea
                placeholder="Comment"
                value={financeData.comment}
                onChange={(e) =>
                  setFinanceData({ ...financeData, comment: e.target.value })
                }
                className="w-full border p-2 rounded"
              ></textarea>
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowApproveModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveSubmit}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Confirm Approve
              </button>

            </div>
          </div>
        </div>
      )}

      {/* ❌ Reject Confirmation */}
      {showRejectConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-sm text-center shadow-lg">
            <p className="text-lg font-medium mb-4">
              Are you sure you want to reject this mission?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowRejectConfirm(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Yes, Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovedMission;
