// src/components/protection/ProtectedRoute.tsx
import React from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  role: string;
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ role, children }) => {
  const token = localStorage.getItem("token");
  const savedRole = localStorage.getItem("role");

  // 🚨 If no token, force back to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 🚨 If user role doesn't match, block access
  if (savedRole !== role) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Otherwise, render the protected component
  return <>{children}</>;
};

export default ProtectedRoute;
