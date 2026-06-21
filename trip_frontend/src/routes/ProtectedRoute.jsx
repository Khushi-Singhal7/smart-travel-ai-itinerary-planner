import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/authContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p>Loading...</p>;

  const location = useLocation(); // ✅ ADD THIS

  if (location.pathname === "/recommended") {
    return children;
  }

  if (!user) {
    // agar user login nahi hai, login page pe bhej do
    return <Navigate to="/login" replace />;
  }

  return children;
}
