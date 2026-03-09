import React, { useState, useEffect } from "react";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type LocationStatusProps = {
  workerId: string;
  missionId: string;
};

const dateConverter = (timestamp: string): string => {
  const timestampNum = Math.round(new Date(timestamp).getTime() / 1000);
  const date: Date = new Date(timestampNum * 1000);
  const now: Date = new Date();

  const diff: number = now.getTime() - date.getTime();
  const diffInSeconds: number = diff / 1000;
  const diffInMinutes: number = diffInSeconds / 60;
  const diffInHours: number = diffInMinutes / 60;
  const diffInDays: number = diffInHours / 24;
  const diffInMonths: number = diffInDays / 30;

  switch (true) {
    case diffInMonths > 12:
      return `${Math.floor(diffInMonths / 12)} years ago and ${Math.floor(diffInMonths % 12)} months ago`;
    case diffInDays > 30:
      return `${Math.floor(diffInMonths)} months ago and ${Math.floor(diffInDays % 30)} days ago`;
    case diffInDays > 7:
      return `${Math.floor(diffInDays / 7)} weeks ago and ${Math.floor(diffInDays % 7)} days ago`;
    case diffInDays >= 1 && diffInDays <= 7:
      return `${Math.floor(diffInDays)} days ago and ${Math.floor(diffInHours % 24)} hours ago`;
    case diffInHours >= 1:
      return `${Math.floor(diffInHours)} hours ago and ${Math.floor(diffInMinutes % 60)} minutes ago`;
    case diffInMinutes >= 1:
      return `${Math.floor(diffInMinutes)} minutes ago and ${Math.floor(diffInSeconds % 60)} seconds ago`;
    default:
      return "Just now";
  }
};

const LocationStatus: React.FC<LocationStatusProps> = ({ missionId }) => {
  const [isOnline, setIsOnline] = useState(false);
  const [lastSeen, setLastSeen] = useState<Date | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${API_BASE_URL}/location/mission/${missionId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (res.data && res.data.success && res.data.data) {
          const locationTime = new Date(res.data.data.timestamp);
          const now = new Date();
          const diffMinutes =
            (now.getTime() - locationTime.getTime()) / (1000 * 60);

          setIsOnline(diffMinutes < 2); // Online if location updated within 2 minutes
          setLastSeen(locationTime);
        } else {
          setIsOnline(false);
          setLastSeen(null);
        }
      } catch {
        setIsOnline(false);
        setLastSeen(null);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [missionId]);

  if (!lastSeen) {
    return (
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
        <span className="text-xs text-gray-500">No data</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <div
        className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
      ></div>
      <span className="text-xs text-gray-600">
        {isOnline
          ? "Live"
          : lastSeen
            ? dateConverter(lastSeen.toISOString())
            : "No data"}
      </span>
    </div>
  );
};

export default LocationStatus;
