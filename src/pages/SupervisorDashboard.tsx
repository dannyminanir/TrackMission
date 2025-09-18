// src/components/pages/SupervisorDashboard.tsx
import React, { useEffect, useState } from "react";
import api from "../api/api";

type Mission = {
  id: number;
  issuedTo: string;
  purpose: string;
  destination: string;
  status: string;
};

const SupervisorDashboard: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);

  useEffect(() => {
    api.get("/api/missions/pending-supervisor").then((res) => setMissions(res.data));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Supervisor Dashboard</h1>
      {missions.length === 0 ? (
        <p>No missions awaiting your approval.</p>
      ) : (
        <ul className="space-y-4">
          {missions.map((m) => (
            <li key={m.id} className="p-4 border rounded shadow">
              <h2 className="font-semibold">{m.destination}</h2>
              <p>By: {m.issuedTo}</p>
              <p>Purpose: {m.purpose}</p>
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={() => api.post(`/api/missions/${m.id}/approve`).then(() => window.location.reload())}
                  className="px-4 py-2 bg-green-600 text-white rounded"
                >
                  Approve
                </button>
                <button
                  onClick={() => api.post(`/api/missions/${m.id}/reject`).then(() => window.location.reload())}
                  className="px-4 py-2 bg-red-600 text-white rounded"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SupervisorDashboard;
