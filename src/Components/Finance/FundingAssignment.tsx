import React, { useMemo, useState } from "react";
import HeaderFin from "./HeaderFin";
import FinanceSidebar from "./FinanceSidebar";
import { FaSearch, FaTimes, FaCheckCircle } from "react-icons/fa";
import {
  useCreatePaymentMutation,
  useGetPaymentsQuery,
  useInitiateMobileMoneyPaymentMutation,
} from "../../app/api/payments";

const FundingAssignment: React.FC = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [successCard, setSuccessCard] = useState<null | {
    title: string;
    message: string;
  }>(null);

  const [formData, setFormData] = useState({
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
    accountName: "",
    network: "MTN",
    countryCode: "RW",
    externalReference: "",
    payerMessage: "",
    payeeNote: "",
  });

  const { data, isLoading, refetch } = useGetPaymentsQuery();
  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [initiateMobileMoneyPayment, { isLoading: isInitiating }] =
    useInitiateMobileMoneyPaymentMutation();

  const payments = data?.data || data || [];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => {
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

  const resetForm = () => {
    setFormData({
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
      accountName: "",
      network: "MTN",
      countryCode: "RW",
      externalReference: "",
      payerMessage: "",
      payeeNote: "",
    });
  };

  const getStatusLabel = (payment: any) => {
    const status = payment?.status;

    switch (status) {
      case "PENDING":
        return "Pending Review";
      case "SUCCESS":
        return "Funded";
      case "FAILED":
      case "CANCELLED":
        return "Funds Rejected";
      case "INITIATED":
      case "PROCESSING":
        return "Drafted";
      default:
        return status || "Pending Review";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending review":
        return "bg-orange-50 text-orange-500 border border-orange-300";
      case "funded":
        return "bg-green-50 text-green-600 border border-green-300";
      case "funds rejected":
        return "bg-red-50 text-red-500 border border-red-300";
      case "drafted":
        return "bg-blue-50 text-blue-600 border border-blue-300";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const filteredPayments = useMemo(() => {
    const mapped = payments.map((payment: any) => {
      const mission = payment?.mission || {};
      const employee = payment?.employee || {};
      const label = getStatusLabel(payment);

      return {
        ...payment,
        title: mission?.missionTitle || "Mission Payment",
        employeeName: employee?.fullName || "Unknown Employee",
        location: mission?.location || "Unknown Location",
        duration:
          mission?.startDate && mission?.endDate
            ? `${new Date(mission.startDate).toLocaleDateString()} - ${new Date(
                mission.endDate
              ).toLocaleDateString()}`
            : "No dates",
        statusLabel: label,
      };
    });

    return mapped.filter((item: any) => {
      const matchesTab =
        activeTab === "All" ||
        item.statusLabel.toLowerCase() === activeTab.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.employeeName.toLowerCase().includes(search.toLowerCase()) ||
        item.location.toLowerCase().includes(search.toLowerCase());

      return matchesTab && matchesSearch;
    });
  }, [payments, activeTab, search]);

  const counts = useMemo(() => {
    const labels = payments.map((payment: any) => getStatusLabel(payment));

    return {
      all: payments.length,
      pending: labels.filter((s: string) => s === "Pending Review").length,
      funded: labels.filter((s: string) => s === "Funded").length,
      rejected: labels.filter((s: string) => s === "Funds Rejected").length,
      drafted: labels.filter((s: string) => s === "Drafted").length,
    };
  }, [payments]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload: any = {
        missionId: formData.missionId,
        employeeId: formData.employeeId,
        requestedAmount: Number(formData.requestedAmount),
        approvedAmount: Number(formData.approvedAmount),
        currency: formData.currency,
        paymentType: formData.paymentType,
        paymentMethod: formData.paymentMethod,
        provider:
          formData.paymentMethod === "MOBILE_MONEY" ? formData.provider : "NONE",
        description: formData.description,
      };

      if (formData.paymentMethod === "MOBILE_MONEY") {
        payload.phoneNumber = formData.phoneNumber;
        payload.accountName = formData.accountName;
        payload.network = formData.network;
        payload.countryCode = formData.countryCode;
        payload.externalReference =
          formData.externalReference || `PAY-${Date.now()}`;
        payload.payerMessage = formData.payerMessage;
        payload.payeeNote = formData.payeeNote;
      }

      await createPayment(payload).unwrap();

      setShowCreateModal(false);
      resetForm();
      refetch();
      setSuccessCard({
        title: "Payment Updated",
        message: "Payment has been updated successfully.",
      });

      setTimeout(() => {
        setSuccessCard(null);
      }, 4000);
    } catch (error: any) {
      alert(error?.data?.message || "Failed to update payment");
    }
  };

  const handleInitiate = async (paymentId: string) => {
    try {
      await initiateMobileMoneyPayment(paymentId).unwrap();
      refetch();
      setSuccessCard({
        title: "Mobile Money Initiated",
        message: "The mobile money payment was initiated successfully.",
      });

      setTimeout(() => {
        setSuccessCard(null);
      }, 4000);
    } catch (error: any) {
      alert(error?.data?.message || "Failed to initiate payment");
    }
  };

  const openCreatePaymentModal = (mission?: any) => {
    if (!mission) {
      resetForm();
      setShowCreateModal(true);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      missionId: mission?.id || "",
      employeeId: mission?.userId || "",
      requestedAmount:
        mission?.totalAmount?.toString() ||
        mission?.transportAmount?.toString() ||
        "",
      approvedAmount:
        mission?.totalAmount?.toString() ||
        mission?.transportAmount?.toString() ||
        "",
      description: mission?.missionTitle
        ? `Payment for ${mission.missionTitle}`
        : "",
      paymentType: "ADVANCE",
      paymentMethod: "MOBILE_MONEY",
      provider: "MTN_MOMO",
      network: "MTN",
      countryCode: "RW",
      phoneNumber: "",
      accountName: "",
      externalReference: "",
      payerMessage: "",
      payeeNote: "",
    }));

    setShowCreateModal(true);
  };

  return (
    <div className="flex min-h-screen bg-[#E6EAF5] w-full">
      <FinanceSidebar />
      <HeaderFin />

      <div className="flex-1 flex flex-col mt-20 ml-65">
        <div className="px-8 mt-6">
          <h1 className="bg-gradient-to-r from-primaryColor-10 to-accent-10 text-lg w-full font-semibold text-black px-5 py-3 rounded-xl shadow inline-block">
            Funding Assignment
          </h1>
        </div>

        <div className="px-8 mt-6 flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl mr-8 ml-8">
          <div className="flex items-center bg-blue-50 rounded-xl shadow px-3 sm:w-96">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search payment"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-2 outline-none text-sm text-gray-600 bg-transparent"
            />
          </div>

          {/* <button
            onClick={() => openCreatePaymentModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Update Payment
          </button> */}
        </div>

        <div className="bg-white mt-4 mr-8 ml-8 rounded-xl">
          <div className="px-8 mt-5 flex flex-wrap gap-4 pb-5">
            {[
              { name: "All", count: counts.all },
              { name: "Pending Review", count: counts.pending },
              { name: "Funded", count: counts.funded },
              { name: "Funds Rejected", count: counts.rejected },
              { name: "Drafted", count: counts.drafted },
            ].map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`py-2 px-4 rounded-xl font-medium text-sm ${
                  activeTab === tab.name
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 bg-gray-50"
                }`}
              >
                {tab.name} ({tab.count})
              </button>
            ))}
          </div>
        </div>

        <div className="px-8 mt-6 space-y-3 pb-8">
          {isLoading ? (
            <div className="text-center text-gray-400 py-6">
              Loading payments...
            </div>
          ) : filteredPayments.length > 0 ? (
            filteredPayments.map((payment: any) => (
              <div
                key={payment.id}
                className="flex justify-between items-center bg-white shadow-sm rounded-xl border border-gray-100 px-5 py-4 hover:shadow-md transition"
              >
                <div>
                  <div className="font-semibold text-gray-800">
                    {payment.title}
                  </div>
                  <div className="text-sm text-gray-500">
                    {payment.employeeName} - {payment.location}
                  </div>
                  <div className="text-xs text-gray-400">{payment.duration}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Amount: {payment.approvedAmount || payment.requestedAmount}{" "}
                    {payment.currency}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Method: {payment.paymentMethod}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusStyle(
                      payment.statusLabel
                    )}`}
                  >
                    {payment.statusLabel}
                  </span>

                  {payment.mission && (
                    <button
                      onClick={() => openCreatePaymentModal(payment.mission)}
                      className="bg-blue-600 text-white px-3 py-2 rounded-lg text-xs hover:bg-blue-700"
                    >
                      Update Payment
                    </button>
                  )}

                  {payment.paymentMethod === "MOBILE_MONEY" &&
                    payment.status === "PENDING" && (
                      <button
                        onClick={() => handleInitiate(payment.id)}
                        disabled={isInitiating}
                        className="bg-green-600 text-white px-3 py-2 rounded-lg text-xs hover:bg-green-700 disabled:opacity-50"
                      >
                        {isInitiating ? "Processing..." : "Initiate"}
                      </button>
                    )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 py-6">
              No payments found.
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-5 text-white flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Update Payment</h2>
                <p className="text-sm text-blue-100 mt-1">
                  Enter only the important payment details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Mission ID
                  </label>
                  <input
                    type="text"
                    name="missionId"
                    value={formData.missionId}
                    readOnly
                    className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm outline-none cursor-not-allowed"
                    placeholder="Mission ID auto-filled"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    name="employeeId"
                    value={formData.employeeId}
                    readOnly
                    className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm outline-none cursor-not-allowed"
                    placeholder="Employee ID auto-filled"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Requested Amount
                  </label>
                  <input
                    type="number"
                    name="requestedAmount"
                    value={formData.requestedAmount}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Approved Amount
                  </label>
                  <input
                    type="number"
                    name="approvedAmount"
                    value={formData.approvedAmount}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Payment Type
                  </label>
                  <select
                    name="paymentType"
                    value={formData.paymentType}
                    onChange={handleChange}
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
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="MOBILE_MONEY">MOBILE_MONEY</option>
                    <option value="CASH">CASH</option>
                    <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                  </select>
                </div>

                {formData.paymentMethod === "MOBILE_MONEY" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Network
                      </label>
                      <select
                        name="network"
                        value={formData.network}
                        onChange={handleChange}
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
                        value={formData.phoneNumber}
                        onChange={handleChange}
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
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="Write short payment description"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-800 hover:to-indigo-700 disabled:opacity-50 transition"
                >
                  {isCreating ? "Processing..." : "Update Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {successCard && (
        <div className="fixed top-24 right-6 z-[60] bg-white border border-green-200 shadow-2xl rounded-2xl p-5 w-[360px] animate-pulse">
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

export default FundingAssignment;