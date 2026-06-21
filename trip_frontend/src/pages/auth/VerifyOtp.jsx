import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendResetOtp, verifyResetOtp } from "../../api/authApi";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", otp: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await sendResetOtp(formData.email);
      setSuccess(res?.data || "OTP sent successfully!");
      sessionStorage.removeItem("otpAccess");
      setOtpSent(true);
    } catch (err) {
      setError(err.response?.data || "Failed to send OTP. Try again!");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await verifyResetOtp(formData.email, formData.otp);
      setSuccess(
        res?.data ||
          "OTP verified successfully! A reset password link has been sent to your email."
      );
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.response?.data || "Invalid OTP. Try again!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-950 to-green-800 text-white">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-md p-8 text-green-900">
        <h2 className="text-3xl font-bold text-center mb-4">Reset Password 🔐</h2>
        <p className="text-center text-green-700 text-sm mb-6">
          {otpSent
            ? "Enter the OTP sent to your email"
            : "Enter your email to receive OTP"}
        </p>

        {!otpSent && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-green-600"
            />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            {success && <p className="text-green-600 text-sm text-center">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-900 text-white rounded-lg shadow-md hover:bg-green-800 flex justify-center items-center"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {otpSent && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <input
              type="text"
              name="otp"
              placeholder="Enter OTP"
              value={formData.otp}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-green-600"
            />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            {success && <p className="text-green-600 text-sm text-center">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-900 text-white rounded-lg shadow-md hover:bg-green-800 flex justify-center items-center"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
