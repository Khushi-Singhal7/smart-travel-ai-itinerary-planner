import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { logins, loginUsingGoogle } from "../../api/authApi";
import { AuthContext } from "../../context/authContext";
import { Mail, Lock } from "lucide-react";

export default function Login() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgottenPassword = () => {
    sessionStorage.setItem("otpAccess", "true");
    navigate("/verifyOtp");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await logins({ email, password });
      const { token, id, email: userEmail, name } = res.data;

      const user = { id, email: userEmail, name };
      localStorage.setItem("token", token);
      login(user);

      navigate("/dashboard");
    } catch (err) {
    const backendMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Login failed.";
    setError(backendMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-r from-green-950 to-green-800 text-white">
      {/* Left Section */}
      <div className="flex-1 flex flex-col justify-center px-10 md:px-20 py-12 space-y-6">
        <h3 className="text-lg font-semibold text-green-200">WELCOME BACK</h3>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          Explore the World with{" "}
          <span className="text-green-400">Trip Planner</span>
        </h1>
        <p className="text-green-200 text-sm max-w-md">
          Sign in to continue your travel planning journey and unlock personalized trip recommendations ✈️
        </p>
      </div>

      {/* Right Section - Form */}
      <div className="flex-1 flex justify-center items-center bg-white rounded-t-3xl md:rounded-none md:rounded-l-3xl shadow-lg p-10 md:p-16">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-center text-green-900 mb-8">
            Login to <span className="text-green-700">Your Account</span>
          </h2>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <p className="text-red-500 text-sm text-center font-medium">
                {error}
              </p>
            )}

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
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-transparent outline-none flex-1 text-green-900 placeholder-green-700"
              />
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <button
                type="button"
                onClick={handleForgottenPassword}
                className="text-sm text-green-800 hover:text-green-900 underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-900 text-white py-3 rounded-lg font-semibold hover:bg-green-800 transition shadow-md"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* Google Login */}
            <button
              type="button"
              onClick={loginUsingGoogle}
              className="w-full mt-3 border border-green-700 text-green-900 py-3 rounded-lg font-semibold hover:bg-green-50 transition"
            >
              Continue with Google 🌐
            </button>

            {/* Register Link */}
            <p className="text-center text-green-800 text-sm mt-4">
              Don’t have an account?{" "}
              <span
                onClick={() => navigate("/signup")}
                className="font-semibold text-green-900 hover:underline cursor-pointer"
              >
                Sign Up
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

