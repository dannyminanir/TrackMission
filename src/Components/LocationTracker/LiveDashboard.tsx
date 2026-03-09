import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// @ts-expect-error - Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type WorkerLocation = {
  workerId: string;
  workerName: string;
  lat: number;
  lng: number;
  timestamp: string;
  accuracy?: number;
};

type LiveDashboardProps = {
  onClose: () => void;
};

interface Mission {
  id: string;
  userId: string;
  fullName: string;
}

const LiveDashboard: React.FC<LiveDashboardProps> = ({ onClose }) => {
  const [locations, setLocations] = useState<WorkerLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllLocations = async () => {
      try {
        const token = localStorage.getItem("token");
        // Get all missions first
        const missionsRes = await axios.get(
          `${API_BASE_URL}/missions/manager`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const missions = missionsRes.data.data || [];
        const locationPromises = missions.map(async (mission: Mission) => {
          try {
            const locationRes = await axios.get(
              `${API_BASE_URL}/location/mission/${mission.id}`,
              { headers: { Authorization: `Bearer ${token}` } },
            );
            if (locationRes.data && locationRes.data.success && locationRes.data.data) {
              return {
                workerId: mission.userId,
                workerName: mission.fullName,
                lat: locationRes.data.data.lat,
                lng: locationRes.data.data.lng,
                timestamp: locationRes.data.data.timestamp,
                accuracy: locationRes.data.data.accuracy,
              };
            }
            return null;
          } catch {
            return null;
          }
        });

        const results = await Promise.all(locationPromises);
        const validLocations = results.filter(Boolean) as WorkerLocation[];
        setLocations(validLocations);
      } catch (error) {
        console.error("Failed to fetch locations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllLocations();
    const interval = setInterval(fetchAllLocations, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading worker locations...</p>
        </div>
      </div>
    );
  }

  const center: [number, number] =
    locations.length > 0
      ? [locations[0].lat, locations[0].lng]
      : [23.8103, 90.4125]; // Default to Dhaka

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[550px] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Live Worker Tracking Dashboard
            </h2>
            <p className="text-sm text-gray-500">
              {locations.length} workers sharing location
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-1">
          {/* Sidebar with worker list */}
          <div className="w-80 border-r bg-gray-50 p-4 overflow-y-auto">
            <h3 className="font-semibold mb-3">Active Workers</h3>
            {locations.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No workers sharing location
              </p>
            ) : (
              locations.map((worker) => (
                <div
                  key={worker.workerId}
                  className="bg-white rounded-lg p-3 mb-2 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="font-medium text-sm">
                      {worker.workerName}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Last update:{" "}
                    {new Date(worker.timestamp).toLocaleTimeString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    {worker.lat.toFixed(4)}, {worker.lng.toFixed(4)}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Map */}
          <div className="flex-1">
            {locations.length > 0 ? (
              <MapContainer
                center={center}
                zoom={12}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap"
                />
                {locations.map((worker) => (
                  <Marker
                    key={worker.workerId}
                    position={[worker.lat, worker.lng]}
                  >
                    <Popup>
                      <div className="text-sm">
                        <strong>{worker.workerName}</strong>
                        <br />
                        Last update:{" "}
                        {new Date(worker.timestamp).toLocaleTimeString()}
                        <br />
                        Accuracy:{" "}
                        {worker.accuracy ? `${worker.accuracy}m` : "Unknown"}
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No active locations to display
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t bg-gray-50">
          <div className="flex justify-between items-center text-sm">
            <div className="text-gray-600">
              Auto-refresh: Every 10 seconds | Total workers: {locations.length}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Close Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveDashboard;
