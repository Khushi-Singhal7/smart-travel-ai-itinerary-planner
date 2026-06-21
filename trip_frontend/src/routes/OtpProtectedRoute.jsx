import React from "react";
import { Navigate } from "react-router-dom";

export default function OtpProtectedRoute({ children }) {
  const otpAccess = sessionStorage.getItem("otpAccess");

  // If user didn't come from signup → redirect to /signup
  if (!otpAccess) {
    return <Navigate to="/signup" replace />;
  }

  // Else allow access
  return children;
}
