import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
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

type LocationData = {
  lat: number;
  lng: number;
  timestamp: string;
  accuracy?: number;
};

type LiveMapProps = {
  workerId: string; // This is now missionId
  workerName: string;
  onClose: () => void;
};

const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

const LiveMap: React.FC<LiveMapProps> = ({ workerId, workerName, onClose }) => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${API_BASE_URL}/location/mission/${workerId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.data && res.data.success && res.data.data) {
          setLocation({
            lat: res.data.data.lat,
            lng: res.data.data.lng,
            timestamp: res.data.data.timestamp,
            accuracy: res.data.data.accuracy,
          });
          setIsTracking(true);
          setError("");
        } else {
          setError("No location data available for this mission");
        }
      } catch (err) {
        console.log("Received fetch location:--", err);
        setError("No location sharing active for this mission");
      }
    };

    fetchLocation();
    const interval = setInterval(fetchLocation, 5000);
    return () => clearInterval(interval);
  }, [workerId]);

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-[400px]">
          <p className="text-red-500 text-center">{error}</p>
          <button
            onClick={onClose}
            className="mt-4 w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[600px] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Live Location Tracking
            </h2>
            <p className="text-sm text-gray-500">Tracking: {workerName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="px-4 py-2 bg-gray-50 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${isTracking ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}
            ></div>
            <span className="text-sm text-gray-600">
              {isTracking ? "Live" : "Offline"}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            Last update: {new Date(location.timestamp).toLocaleTimeString()}
          </div>
        </div>

        <div className="flex-1 relative">
          <MapContainer
            center={[location.lat, location.lng]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap"
            />
            <MapUpdater center={[location.lat, location.lng]} />
            <Marker position={[location.lat, location.lng]}>
              <Popup>
                <div className="text-sm">
                  <strong>{workerName}</strong>
                  <br />
                  Lat: {location.lat.toFixed(6)}
                  <br />
                  Lng: {location.lng.toFixed(6)}
                  <br />
                  {location.accuracy && `Accuracy: ${location.accuracy}m`}
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>

        <div className="p-4 border-t bg-gray-50">
          <div className="flex justify-between items-center text-sm">
            <div className="text-gray-600">
              Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Close Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
