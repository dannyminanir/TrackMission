import React, { useState, useEffect } from "react";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type LocationSharingProps = {
  missionId: string;
  missionTitle: string;
  onClose: () => void;
  onSharingChange: (isSharing: boolean) => void;
};

const LocationSharing: React.FC<LocationSharingProps> = ({
  missionId,
  missionTitle,
  onClose,
  onSharingChange,
}) => {
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState("");
  const [watchId, setWatchId] = useState<number | null>(null);

  // Check if already sharing on component mount
  useEffect(() => {
    const savedSharingState = localStorage.getItem(`sharing_${missionId}`);
    if (savedSharingState === 'true') {
      startSharing();
    }
  }, [missionId]);

  const startSharing = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    const id = navigator.geolocation.watchPosition(
      async (position) => {
        try {
          const token = localStorage.getItem("token");
          await axios.post(
            `${API_BASE_URL}/location/update`,
            {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              missionId,
            },
            { headers: { Authorization: `Bearer ${token}` } },
          );
          setIsSharing(true);
          setError("");
          onSharingChange(true);
          localStorage.setItem(`sharing_${missionId}`, 'true');
        } catch {
          setError("Failed to update location");
        }
      },
      () => setError("Location access denied"),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 },
    );
    setWatchId(id);
  };

  const stopSharing = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setIsSharing(false);
      onSharingChange(false);
      localStorage.removeItem(`sharing_${missionId}`);
    }
  };

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[400px]">
        <h3 className="text-lg font-semibold mb-4">Share Location</h3>
        <p className="text-sm text-gray-600 mb-4">Mission: {missionTitle}</p>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <div className="flex items-center gap-2 mb-4">
          <div
            className={`w-3 h-3 rounded-full ${isSharing ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}
          ></div>
          <span className="text-sm">
            {isSharing ? "Sharing location..." : "Not sharing"}
          </span>
        </div>

        <div className="flex gap-3">
          {!isSharing ? (
            <button
              onClick={startSharing}
              className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Start Sharing
            </button>
          ) : (
            <button
              onClick={stopSharing}
              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Stop Sharing
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationSharing;
