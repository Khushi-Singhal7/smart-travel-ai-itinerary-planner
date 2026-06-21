import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signup } from "../../api/authApi";
import { Mail, Lock, User } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      return setError("⚠️ Passwords do not match");
    }

    setLoading(true);
    try {
      await signup({
        name,
        email,
        password,
      });
      sessionStorage.setItem("otpAccess", "true");
      navigate("/otpVerify", { state: { email } });
    } catch (err) {
  const errData = err.response?.data;
  const message =
    typeof errData === "object"
      ? errData.message || "Registration failed."
      : errData || "Registration failed.";
  setError(message);
} finally {
  setLoading(false);
}

  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-r from-green-950 to-green-800 text-white">
      {/* Left Section */}
      <div className="flex-1 flex flex-col justify-center px-10 md:px-20 py-12 space-y-6">
        <h3 className="text-lg font-semibold text-green-200">JOIN FOR FREE</h3>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          Plan Your <span className="text-green-400">Dream Trip</span> <br />
          with the Best Travel Assistant
        </h1>
        <p className="text-green-200 text-sm max-w-md">
          Discover destinations, plan itineraries, and enjoy your journey —
          smarter, easier, and greener 🌿
        </p>
      </div>

      {/* Right Section - Form */}
      <div className="flex-1 flex justify-center items-center bg-white rounded-t-3xl md:rounded-none md:rounded-l-3xl shadow-lg p-10 md:p-16">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-center text-green-900 mb-8">
            Create <span className="text-green-700">Account</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <p className="text-red-500 text-sm text-center font-medium">
                {error}
              </p>
            )}

            {/* Name */}
            <div className="flex items-center bg-green-50 rounded-lg px-3 py-2 shadow-sm">
              <User className="text-green-800 mr-2" size={20} />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-transparent outline-none flex-1 text-green-900 placeholder-green-700"
              />
            </div>

            {/* Email */}
            <div className="flex items-center bg-green-50 rounded-lg px-3 py-2 shadow-sm">
              <Mail className="text-green-800 mr-2" size={20} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-transparent outline-none flex-1 text-green-900 placeholder-green-700"
              />
            </div>

            {/* Password */}
            <div className="flex items-center bg-green-50 rounded-lg px-3 py-2 shadow-sm">
              <Lock className="text-green-800 mr-2" size={20} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-transparent outline-none flex-1 text-green-900 placeholder-green-700"
              />
            </div>

            {/* Confirm Password */}
            <div className="flex items-center bg-green-50 rounded-lg px-3 py-2 shadow-sm">
              <Lock className="text-green-800 mr-2" size={20} />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-transparent outline-none flex-1 text-green-900 placeholder-green-700"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-900 text-white py-3 rounded-lg font-semibold hover:bg-green-800 transition shadow-md"
            >
              {loading ? "Registering..." : "Sign Up"}
            </button>

            {/* Already have account */}
            <p className="text-center text-green-800 text-sm mt-4">
              Already have an account?{" "}
              <span
                onClick={() => navigate("/login")}
                className="font-semibold text-green-900 hover:underline cursor-pointer"
              >
                Login
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
