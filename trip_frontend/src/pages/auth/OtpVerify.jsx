import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOtp } from "../../api/authApi";

export default function OtpVerify() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email; // from signup

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!otp) return setError("Enter the OTP");

    setLoading(true);
    try {
      await verifyOtp(email, otp);
      setSuccess("OTP verified successfully! Redirecting to login...");
      
      setTimeout(() => {
        sessionStorage.removeItem("otpAccess"); 
        navigate("/login"); 
      }, 2000);
      
    } catch (err) {
      setError(err.response?.data || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-950 to-green-800 text-white">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-md p-8 text-green-900">
        <h2 className="text-3xl font-bold text-center mb-4">Verify OTP 🔐</h2>
        <p className="text-center text-green-700 text-sm mb-6">
          Enter the OTP sent to <span className="font-semibold">{email}</span>
        </p>

        <form onSubmit={handleVerify} className="space-y-5">
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          {success && <p className="text-green-600 text-sm text-center">{success}</p>}

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-green-600"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-900 text-white rounded-lg shadow-md hover:bg-green-800 flex justify-center items-center"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}

