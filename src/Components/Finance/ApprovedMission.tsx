import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/store";
import {
  fetchFinanceManagerMissions,
  approveMissionByFinance,
  rejectMissionByFinance,
  deleteMission,
} from "../../redux/EmployeeRedux/EmpMissions";
import {
  useCreatePaymentMutation,
  useInitiateMobileMoneyPaymentMutation,
} from "../../app/api/payments";
import HeaderFin from "./HeaderFin";
import FinanceSidebar from "./FinanceSidebar";
import {
  FaSearch,
  FaEye,
  FaTrash,
  FaFilePdf,
  FaTimes,
  FaCheckCircle,
  FaMoneyBillWave,
  FaFileAlt,
  FaDownload,
} from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const ApprovedMission: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { missions, loading, error } = useSelector(
    (state: RootState) => state.EmployeeMissions
  );

  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showFundingModal, setShowFundingModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [successCard, setSuccessCard] = useState<null | {
    title: string;
    message: string;
  }>(null);

  const [financeData, setFinanceData] = useState({
    accommodationAmount: 0,
    transportAmount: 0,
    dailyAllowanceAmount: 0,
    comment: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    missionId: "",
    employeeId: "",
    requestedAmount: "",
    approvedAmount: "",
    currency: "RWF",
    paymentType: "ADVANCE",
    paymentMethod: "MOBILE_MONEY",
    provider: "MTN_MOMO",
    description: "",
    phoneNumber: "",
    network: "MTN",
  });

  const [createPayment, { isLoading: isCreatingPayment }] =
    useCreatePaymentMutation();
  const [initiateMobileMoneyPayment, { isLoading: isInitiatingPayment }] =
    useInitiateMobileMoneyPaymentMutation();

  useEffect(() => {
    dispatch(fetchFinanceManagerMissions());
  }, [dispatch]);

  const showSuccessMessage = (title: string, message: string) => {
    setSuccessCard({ title, message });
    setTimeout(() => setSuccessCard(null), 4000);
  };

  const getMissionDocuments = (mission: any) => {
    if (Array.isArray(mission?.documents) && mission.documents.length > 0) {
      return mission.documents.filter((doc: any) => doc?.documentUrl);
    }
    return [];
  };

const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const API_BASE_URL = RAW_API_BASE_URL.replace(/\/api\/?$/, "");

const getDocumentUrl = (doc: any) => {
  const rawUrl = String(doc?.documentUrl || "").trim();
  if (!rawUrl) return null;

  const cleanPath = rawUrl
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/?api\//, "")
    .replace(/^\/+/, "");

  if (cleanPath.startsWith("uploads/missions/")) {
    return `${API_BASE_URL}/${cleanPath}`;
  }

  const fileName = cleanPath.split("/").filter(Boolean).pop();
  if (!fileName) return null;

  return `${API_BASE_URL}/uploads/missions/${fileName}`;
};
  const getFileName = (doc: any, index: number) => {
    if (!doc) return `Document ${index + 1}`;

    return (
      doc.documentName ||
      doc.fileName ||
      doc.originalname ||
      `Document ${index + 1}`
    );
  };

  const handleDownloadMissionDetails = (mission: any) => {
    if (!mission) {
      alert("No mission selected");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Mission Details Report", 14, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
      14,
      28
    );

    autoTable(doc, {
      startY: 38,
      head: [["Field", "Value"]],
      body: [
        ["Employee", mission.user?.fullName || "—"],
        ["Email", mission.user?.email || "No email"],
        ["Position", mission.jobPosition || "—"],
        ["Mission Title", mission.missionTitle || "—"],
        ["Location", mission.location || "—"],
        ["Status", mission.status || "—"],
        [
          "Start Date",
          mission.startDate
            ? new Date(mission.startDate).toLocaleDateString()
            : "—",
        ],
        [
          "End Date",
          mission.endDate
            ? new Date(mission.endDate).toLocaleDateString()
            : "—",
        ],
        [
          "Total Budget",
          mission.totalAmount
            ? `${Number(mission.totalAmount).toLocaleString()} RWF`
            : "—",
        ],
        ["Description", mission.missionDescription || "—"],
      ],
      styles: {
        fontSize: 10,
        cellPadding: 3,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 45, fontStyle: "bold" },
        1: { cellWidth: 130 },
      },
    });

    const documents = getMissionDocuments(mission);

    if (documents.length > 0) {
      const finalY = (doc as any).lastAutoTable.finalY || 60;

      autoTable(doc, {
        startY: finalY + 10,
        head: [["Documents"]],
        body: documents.map((docItem: any, index: number) => [
          getFileName(docItem, index),
        ]),
        styles: {
          fontSize: 10,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [22, 163, 74],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
      });
    }

    const safeTitle = (mission.missionTitle || "mission-details")
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();

    doc.save(`${safeTitle}.pdf`);
  };

  const handleView = (mission: any) => {
    console.log("mission documents:", mission?.documents);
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
      alert("This mission has no previous action — cannot approve yet.");
      return;
    }

    dispatch(
      approveMissionByFinance({
        actionId: selectedMission.actionId,
        ...financeData,
      })
    ).then(() => {
      setShowApproveModal(false);
      setShowModal(false);
      dispatch(fetchFinanceManagerMissions());
      showSuccessMessage(
        "Mission Approved",
        "Mission was approved successfully by finance."
      );
    });
  };

  const handleReject = () => {
    if (!selectedMission) return;

    dispatch(rejectMissionByFinance(selectedMission.id)).then(() => {
      setShowRejectConfirm(false);
      setShowModal(false);
      dispatch(fetchFinanceManagerMissions());
      showSuccessMessage(
        "Mission Rejected",
        "Mission was rejected successfully."
      );
    });
  };

  const handlePaymentChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setPaymentForm((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "network") {
        updated.provider = value === "MTN" ? "MTN_MOMO" : "AIRTEL_MONEY";
      }

      if (name === "paymentMethod" && value !== "MOBILE_MONEY") {
        updated.provider = "NONE";
      }

      if (name === "paymentMethod" && value === "MOBILE_MONEY") {
        updated.provider =
          updated.network === "MTN" ? "MTN_MOMO" : "AIRTEL_MONEY";
      }

      return updated;
    });
  };

  const openFundingModal = (mission: any) => {
    setSelectedMission(mission);
    setPaymentForm({
      missionId: mission?.id || "",
      employeeId: mission?.userId || "",
      requestedAmount: String(
        mission?.totalAmount || mission?.transportAmount || 0
      ),
      approvedAmount: String(
        mission?.totalAmount || mission?.transportAmount || 0
      ),
      currency: "RWF",
      paymentType: "ADVANCE",
      paymentMethod: "MOBILE_MONEY",
      provider: "MTN_MOMO",
      description: mission?.missionTitle
        ? `Payment for ${mission.missionTitle}`
        : "",
      phoneNumber: mission?.user?.phoneNumber || "",
      network: "MTN",
    });
    setShowFundingModal(true);
  };

  const handleCreateFunding = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload: any = {
        missionId: paymentForm.missionId,
        employeeId: paymentForm.employeeId,
        requestedAmount: Number(paymentForm.requestedAmount),
        approvedAmount: Number(paymentForm.approvedAmount),
        currency: paymentForm.currency,
        paymentType: paymentForm.paymentType,
        paymentMethod: paymentForm.paymentMethod,
        provider:
          paymentForm.paymentMethod === "MOBILE_MONEY"
            ? paymentForm.provider
            : "NONE",
        description: paymentForm.description,
      };

      if (paymentForm.paymentMethod === "MOBILE_MONEY") {
        payload.phoneNumber = paymentForm.phoneNumber;
        payload.network = paymentForm.network;
        payload.countryCode = "RW";
        payload.externalReference = `PAY-${Date.now()}`;
        payload.payerMessage = "Mission payment";
        payload.payeeNote = "Approved mission funds";
      }

      const response: any = await createPayment(payload).unwrap();

      if (paymentForm.paymentMethod === "MOBILE_MONEY" && response?.data?.id) {
        await initiateMobileMoneyPayment(response.data.id).unwrap();
      }

      setShowFundingModal(false);
      dispatch(fetchFinanceManagerMissions());
      showSuccessMessage(
        "Funding Assigned",
        "Payment was created successfully for the selected mission."
      );
    } catch (error: any) {
      alert(error?.data?.message || "Failed to assign funding");
    }
  };

  const filteredMissions = missions.filter((m: any) => {
    const matchesSearch =
      m.missionTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "All" || m.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = useMemo(() => {
    return {
      total: missions.length,
      managerApproved: missions.filter(
        (m: any) => m.status === "manager_approved"
      ).length,
      financeApproved: missions.filter(
        (m: any) => m.status === "financial_approved"
      ).length,
      rejected: missions.filter((m: any) => m.status === "rejected").length,
    };
  }, [missions]);

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "manager_approved":
        return "bg-blue-100 text-blue-700 border border-blue-200";
      case "financial_approved":
        return "bg-green-100 text-green-700 border border-green-200";
      case "rejected":
        return "bg-red-100 text-red-700 border border-red-200";
      default:
        return "bg-gray-100 text-gray-600 border border-gray-200";
    }
  };

  return (
    <div className="flex min-h-screen bg-[#E6EAF5] w-full">
      <FinanceSidebar />

      <div className="flex-1 flex flex-col mt-20 ml-65">
        <HeaderFin />

        <div className="px-8 mt-6">
          <div className="bg-gradient-to-r from-primaryColor-10 to-accent-10 rounded-2xl shadow px-6 py-4">
            <h1 className="text-xl font-bold text-black">Approved Missions</h1>
            <p className="text-sm text-gray-700 mt-1">
              Review finance-ready missions, approve budgets, and assign funding.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-8 mt-6">
          <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100">
            <p className="text-sm text-gray-500">Total Missions</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-2">
              {stats.total}
            </h3>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100">
            <p className="text-sm text-gray-500">Manager Approved</p>
            <h3 className="text-2xl font-bold text-blue-700 mt-2">
              {stats.managerApproved}
            </h3>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100">
            <p className="text-sm text-gray-500">Finance Approved</p>
            <h3 className="text-2xl font-bold text-green-700 mt-2">
              {stats.financeApproved}
            </h3>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100">
            <p className="text-sm text-gray-500">Rejected</p>
            <h3 className="text-2xl font-bold text-red-700 mt-2">
              {stats.rejected}
            </h3>
          </div>
        </div>

        <div className="px-8 mt-6 bg-white rounded-2xl p-4 ml-8 mr-8 shadow-sm">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex items-center border border-gray-300 bg-blue-50 rounded-xl shadow-sm px-3 w-full sm:w-96">
              <FaSearch className="text-gray-400" />
              <input
                type="text"
                placeholder="Search missions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 px-2 outline-none text-sm text-gray-600 bg-transparent"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm bg-white"
              >
                <option value="All">All Status</option>
                <option value="manager_approved">Manager Approved</option>
                <option value="financial_approved">Financial Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-2xl mx-8 mt-6 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-800 font-semibold text-lg">
              Mission Records
            </h2>
            <span className="text-sm text-gray-500">
              {filteredMissions.length} result(s)
            </span>
          </div>

          {loading && (
            <div className="text-center text-gray-400 py-10">
              Loading missions...
            </div>
          )}

          {error && (
            <div className="text-center text-red-500 py-10">{error}</div>
          )}

          {!loading && filteredMissions && filteredMissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-600">
                <thead className="border-b text-gray-500 bg-slate-50">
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
                      className="border-b last:border-none hover:bg-slate-50 transition"
                    >
                      <td className="py-4 px-4">
                        <div>
                          <span className="font-medium text-sm text-gray-800">
                            {m.user?.fullName || "—"}
                          </span>
                          <div className="text-xs text-gray-400">
                            {m.user?.email || "No email"}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">{m.jobPosition || "—"}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">
                        {m.missionTitle}
                      </td>
                      <td className="py-4 px-4">{m.location}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                            m.status
                          )}`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {new Date(m.startDate).toLocaleDateString()} -{" "}
                        {new Date(m.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4">
                        {m.totalAmount
                          ? `${Number(m.totalAmount).toLocaleString()} RWF`
                          : "—"}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleView(m)}
                            className="h-9 w-9 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center"
                            title="View"
                          >
                            <FaEye />
                          </button>

                          {m.status === "financial_approved" && (
                            <button
                              onClick={() => openFundingModal(m)}
                              className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-2 rounded-xl hover:bg-indigo-700 text-xs"
                              title="Pay"
                            >
                              <FaMoneyBillWave />
                              Pay
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(m.id)}
                            className="h-9 w-9 rounded-full bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            !loading && (
              <div className="text-center text-gray-400 py-10">
                No missions found.
              </div>
            )
          )}
        </div>
      </div>

      {showModal && selectedMission && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-2 py-2 text-white flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  Mission Details - {selectedMission.missionTitle}
                </h2>
                <p className="text-sm text-blue-100 mt-1">
                  Review mission information before taking action.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleDownloadMissionDetails(selectedMission)}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl hover:bg-green-700 transition text-sm"
                >
                  <FaFilePdf />
                  Download All
                </button>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-full bg-white/15 p-2 hover:bg-white/25"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm">
              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Employee</p>
                <p className="font-medium">
                  {selectedMission.user?.fullName || "—"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Email</p>
                <p className="font-medium">
                  {selectedMission.user?.email || "No email"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Position</p>
                <p className="font-medium">
                  {selectedMission.jobPosition || "—"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Location</p>
                <p className="font-medium">
                  {selectedMission.location || "—"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Status</p>
                <p className="font-medium">{selectedMission.status || "—"}</p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2">
                <p className="text-gray-500 text-xs mb-1">Total Budget</p>
                <p className="font-medium">
                  {selectedMission.totalAmount
                    ? `${Number(selectedMission.totalAmount).toLocaleString()} RWF`
                    : "—"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2 md:col-span-2">
                <p className="text-gray-500 text-xs mb-1">Description</p>
                <p className="font-medium">
                  {selectedMission.missionDescription || "—"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2 md:col-span-2">
                <p className="text-gray-500 text-xs mb-1">Duration</p>
                <p className="font-medium">
                  {new Date(selectedMission.startDate).toLocaleDateString()} -{" "}
                  {new Date(selectedMission.endDate).toLocaleDateString()}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-2 md:col-span-2">
                <div className="flex items-center gap-2 mb-3">
                  <FaFileAlt className="text-blue-600" />
                  <p className="text-gray-700 font-semibold">
                    Uploaded Documents
                  </p>
                </div>

                {getMissionDocuments(selectedMission).length > 0 ? (
                  <div className="space-y-2">
                    {getMissionDocuments(selectedMission).map(
                      (doc: any, index: number) => {
                        const documentUrl = getDocumentUrl(doc);

                        return (
                          <div
                            key={doc.id || index}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-10 w-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                                <FaFilePdf />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-800 truncate">
                                  {getFileName(doc, index)}
                                </p>
                                <p className="text-xs text-slate-400 truncate">
                                  File uploaded during mission creation
                                </p>
                              </div>
                            </div>

                            {documentUrl ? (
                              <a
                                href={documentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 text-xs"
                              >
                                <FaDownload />
                                Open
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400">
                                No file link
                              </span>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-slate-400">
                    No uploaded document found for this mission.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 px-1 pb-1">
              {selectedMission.status === "manager_approved" && (
                <>
                  <button
                    onClick={() => setShowApproveModal(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setShowRejectConfirm(true)}
                    className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700"
                  >
                    Reject
                  </button>
                </>
              )}

              {selectedMission.status === "financial_approved" && (
                <button
                  onClick={() => {
                    setShowModal(false);
                    openFundingModal(selectedMission);
                  }}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700"
                >
                  Pay
                </button>
              )}

              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-xl hover:bg-gray-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-semibold mb-4">Approve Mission</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Accommodation Amount
                </label>
                <input
                  type="number"
                  value={financeData.accommodationAmount}
                  onChange={(e) =>
                    setFinanceData({
                      ...financeData,
                      accommodationAmount: +e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-xl mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Transport Amount
                </label>
                <input
                  type="number"
                  value={financeData.transportAmount}
                  onChange={(e) =>
                    setFinanceData({
                      ...financeData,
                      transportAmount: +e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-xl mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Daily Allowance Amount
                </label>
                <input
                  type="number"
                  value={financeData.dailyAllowanceAmount}
                  onChange={(e) =>
                    setFinanceData({
                      ...financeData,
                      dailyAllowanceAmount: +e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-xl mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Comment
                </label>
                <textarea
                  value={financeData.comment}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, comment: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl mt-1"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowApproveModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-xl hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveSubmit}
                className="bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700"
              >
                Confirm Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {showRejectConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center shadow-2xl">
            <p className="text-lg font-medium mb-4">
              Are you sure you want to reject this mission?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowRejectConfirm(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded-xl hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700"
              >
                Yes, Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {showFundingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-2 py-2 text-white flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Assign Funding</h2>
                <p className="text-sm text-blue-100 mt-1">
                  Payment details are prepared from the selected approved
                  mission.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowFundingModal(false)}
                className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateFunding} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Mission ID
                  </label>
                  <input
                    type="text"
                    value={paymentForm.missionId}
                    readOnly
                    className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={paymentForm.employeeId}
                    readOnly
                    className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Requested Amount
                  </label>
                  <input
                    type="number"
                    name="requestedAmount"
                    value={paymentForm.requestedAmount}
                    onChange={handlePaymentChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Approved Amount
                  </label>
                  <input
                    type="number"
                    name="approvedAmount"
                    value={paymentForm.approvedAmount}
                    onChange={handlePaymentChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Payment Type
                  </label>
                  <select
                    name="paymentType"
                    value={paymentForm.paymentType}
                    onChange={handlePaymentChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="ADVANCE">ADVANCE</option>
                    <option value="REIMBURSEMENT">REIMBURSEMENT</option>
                    <option value="SETTLEMENT">SETTLEMENT</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    value={paymentForm.paymentMethod}
                    onChange={handlePaymentChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="MOBILE_MONEY">MOBILE_MONEY</option>
                    <option value="CASH">CASH</option>
                    <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                  </select>
                </div>

                {paymentForm.paymentMethod === "MOBILE_MONEY" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Network
                      </label>
                      <select
                        name="network"
                        value={paymentForm.network}
                        onChange={handlePaymentChange}
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      >
                        <option value="MTN">MTN</option>
                        <option value="AIRTEL">AIRTEL</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        name="phoneNumber"
                        value={paymentForm.phoneNumber}
                        onChange={handlePaymentChange}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        placeholder="2507XXXXXXXX"
                      />
                    </div>
                  </>
                )}

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={paymentForm.description}
                    onChange={handlePaymentChange}
                    rows={3}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="Write short payment description"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowFundingModal(false)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreatingPayment || isInitiatingPayment}
                  className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-800 hover:to-indigo-700 disabled:opacity-50 transition"
                >
                  {isCreatingPayment || isInitiatingPayment
                    ? "Processing..."
                    : "Save Funding"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {successCard && (
        <div className="fixed top-24 right-6 z-[60] bg-white border border-green-200 shadow-2xl rounded-2xl p-5 w-[360px]">
          <div className="flex items-start gap-3">
            <div className="bg-green-100 text-green-600 rounded-full p-2">
              <FaCheckCircle size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">
                {successCard.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {successCard.message}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovedMission;