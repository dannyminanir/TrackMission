import React, { useState, useEffect } from "react";
import axios from "axios";

type LocationStatusProps = {
  workerId: string;
  missionId: string;
};

const LocationStatus: React.FC<LocationStatusProps> = ({ missionId }) => {
  const [isOnline, setIsOnline] = useState(false);
  const [lastSeen, setLastSeen] = useState<Date | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:5000/api/location/mission/${missionId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (res.data && res.data.success && res.data.data) {
          const locationTime = new Date(res.data.data.timestamp);
          const now = new Date();
          const diffMinutes = (now.getTime() - locationTime.getTime()) / (1000 * 60);
          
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
      <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></div>
      <span className="text-xs text-gray-600">
        {isOnline ? "Live" : lastSeen ? `${Math.floor((new Date().getTime() - lastSeen.getTime()) / (1000 * 60))}m ago` : "No data"}
      </span>
    </div>
  );
};

export default LocationStatus;