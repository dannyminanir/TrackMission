import React, { useEffect, useState } from "react";
import { SiTicktick } from "react-icons/si";
import { FaCheck } from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";
import { RiFileCloseLine } from "react-icons/ri";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
interface NotificationCardProps {
  title: string;
  message: string;
  time: string;
  status: "approved" | "completed" | "pending" | "rejected";
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  title,
  message,
  time,
  status,
}) => {
  const getBorderColor = () => {
    switch (status) {
      case "approved":
      case "completed":
        return "border-green-500";
      case "pending":
        return "border-[#FFB361]";
      case "rejected":
        return "border-[#FA7878]";
      default:
        return "border-gray-300";
    }
  };

  const getIcon = () => {
    switch (status) {
      case "completed":
        return <SiTicktick size={30} className="text-green-500" />;
      case "approved":
        return <FaCheck size={30} className="text-green-500" />;
      case "pending":
        return <MdOutlinePendingActions size={30} className="text-[#FFB361]" />;
      case "rejected":
        return <RiFileCloseLine size={30} className="text-[#FA7878]" />;
      default:
        return null;
    }
  };

  return (
    <li
      className={`rounded-lg ${getBorderColor()} border-l-2 bg-white shadow-sm flex gap-5 p-5 items-start w-full max-w-3xl mx-auto`}
    >
      <div className="mt-3 bg-gray-100 p-2">{getIcon()}</div>
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-sm text-start text-gray-800">{message}</p>
        <p className="text-xs text-gray-500">{time}</p>
      </div>
    </li>
  );
};

const NotificationPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationCardProps[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("token");
        if (!token) {
          setError("You must be logged in to view notifications.");
          return;
        }

        // Fetch employee missions as the source of notifications
        const res = await axios.get(`${API_BASE_URL}/missions/employee`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const missions: any[] = res.data?.data || [];

        const mapped: NotificationCardProps[] = missions.map((m) => {
          const statusRaw = (m.status || "").toLowerCase();
          let status: NotificationCardProps["status"] = "pending";
          let message: string;

          if (statusRaw === "completed") {
            status = "completed";
            message = `Your mission "${m.missionTitle}" has been completed.`;
          } else if (statusRaw === "manager_approved" || statusRaw === "financial_approved") {
            status = "approved";
            message = `Your mission "${m.missionTitle}" was approved (${statusRaw.replace("_", " ")}).`;
          } else if (statusRaw === "rejected") {
            status = "rejected";
            message = `Your mission "${m.missionTitle}" was rejected.`;
          } else {
            status = "pending";
            message = `Your mission "${m.missionTitle}" is pending approval.`;
          }

          const timeSource = m.updatedAt || m.createdAt;
          const time = timeSource
            ? new Date(timeSource).toLocaleString()
            : "Recently";

          return {
            title: m.missionTitle || "Mission update",
            message,
            time,
            status,
          };
        });

        // Show latest first
        setNotifications(mapped.sort((a, b) => (a.time < b.time ? 1 : -1)));
      } catch (err: any) {
        console.error("Error fetching notifications:", err);
        setError(err?.response?.data?.message || "Failed to load notifications.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="flex flex-col px-4 w-full">
      <div className="py-1 bg-gradient-to-l from-accent-10 rounded-md to-primaryColor-50">
        <h1 className="font-bold text-2xl text-center">Notifications</h1>
      </div>

      <div className="mt-4 flex justify-center">
        <div className="w-full max-w-3xl">
          {loading && (
            <p className="text-center text-gray-500 py-4">Loading notifications...</p>
          )}
          {error && !loading && (
            <p className="text-center text-red-500 py-4">{error}</p>
          )}
          {!loading && !error && notifications.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              You have no notifications yet.
            </p>
          )}

          {!loading && !error && notifications.length > 0 && (
            <ul className="flex flex-col gap-3 mt-2 items-stretch">
              {notifications.map((n, idx) => (
                <NotificationCard key={idx} {...n} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPage;
