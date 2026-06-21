import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { resetPasswordGet, resetPasswordPost } from "../../api/authApi";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  // ✅ Token check
  useEffect(() => {
    const checkToken = async () => {
      try {
        await resetPasswordGet(token);
        setIsValid(true);
      } catch {
        setIsValid(false);
      } finally {
        setLoading(false);
      }
    };
    if (token) checkToken();
  }, [token]);

  // ✅ Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage("❌ Passwords do not match");
      return;
    }
    try {
      await resetPasswordPost(token, newPassword);
      setMessage("✅ Password updated successfully!");
      setTimeout(() => navigate("/login"), 2000);
    } catch {
      setMessage("❌ Reset failed. Link invalid/expired.");
    }
  };

  // ✅ Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-green-50">
        <p className="text-lg text-green-700">⏳ Checking reset link...</p>
      </div>
    );
  }

  // ❌ Invalid link
  if (!isValid) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-green-50">
        <div className="bg-white shadow-xl p-8 rounded-2xl text-center w-[25rem] border border-green-200">
          <h2 className="text-red-600 font-bold text-2xl">Link Expired</h2>
          <p className="text-gray-600 mt-2">
            ❌ This password reset link is invalid or expired.
          </p>
          <button
            onClick={() => navigate("/forgot-password")}
            className="mt-4 bg-green-600 hover:bg-green-700 text-white py-2 px-5 rounded-full font-semibold transition"
          >
            Request New Link
          </button>
        </div>
      </div>
    );
  }

  // ✅ Green Theme UI
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-green-100 px-4">
      <div className="flex flex-col md:flex-row items-center justify-center w-full max-w-6xl">
        
        {/* Left side */}
        <div className="text-center md:text-left mb-8 md:mb-0 md:w-1/2 px-4">
          <h1 className="text-green-700 font-extrabold text-6xl">TripPlanner</h1>
          <p className="text-gray-700 text-xl mt-3">
            Simplifying your journeys — one plan at a time 🌿
          </p>
        </div>

        {/* Right side card */}
        <div className="md:w-1/3 w-full">
          <div className="bg-white shadow-2xl p-6 rounded-2xl border border-green-200">
            <h2 className="text-center font-semibold text-2xl mb-3 text-green-700">
              Reset Your Password
            </h2>
            <p className="text-center text-gray-600 mb-5">
              Enter your new password below
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="password"
                placeholder="New password"
                className="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-green-500 focus:outline-none"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Confirm new password"
                className="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-green-500 focus:outline-none"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 rounded-md font-semibold hover:bg-green-700 transition disabled:opacity-50"
                disabled={loading}
              >
                Change Password
              </button>
            </form>

            {/* Message */}
            {message && (
              <p
                className={`mt-3 text-center font-semibold ${
                  message.includes("✅") ? "text-green-600" : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}

            {/* Back to login */}
            <div className="text-center mt-4">
              <button
                onClick={() => navigate("/login")}
                className="text-green-700 font-semibold hover:underline"
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;

