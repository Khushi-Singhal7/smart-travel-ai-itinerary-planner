import React from "react";
import { ToastContainer, toast } from "react-toastify";
import "leaflet/dist/leaflet.css";
import "react-toastify/dist/ReactToastify.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Dashboard from "./pages/auth/Dashboard";
import TripDetail from "./pages/auth/TripDetail";
import Profile from "./pages/auth/Profile";
import OtpVerify from "./pages/auth/OtpVerify";
import ProtectedRoute from "./routes/ProtectedRoute";
import Home from "./pages/auth/Home";
import About from "./pages/auth/About";
import Contact from "./pages/auth/Contact";
import OAuth2RedirectHandler from "./pages/auth/OAuth2RedirectHandler";
import VerifyOtp from "./pages/auth/VerifyOtp";
import ResetPassword from "./pages/auth/ResetPassword";
import OtpProtectedRoute from "./routes/OtpProtectedRoute";
import Expenses from "./pages/trips/Expenses";
import Trips from "./pages/trips/Trips";
import Reviews from "./pages/trips/Reviews";
import Hotels from "./pages/trips/Hotels";
import Restaurants from "./pages/trips/Restaurants";
import VacationRentals from "./pages/trips/VacationRentals";
import TripMembers from "./pages/trips/TripMembers";
import PendingInvites from "./pages/trips/PendingInvites";
import Recommended from "./pages/trips/Recommended";
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/otpVerify" element={<OtpProtectedRoute><OtpVerify /></OtpProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/trip/:id" element={<ProtectedRoute><TripDetail /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="*" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
          <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>}></Route>
          <Route path="/review" element={<ProtectedRoute><Reviews /></ProtectedRoute>}></Route>
          <Route path="/oauth2/success" element={<OAuth2RedirectHandler />} />
          <Route path="/verifyOtp" element={<OtpProtectedRoute><VerifyOtp /></OtpProtectedRoute>}></Route>
          <Route path="/resetPassword" element={<ResetPassword />} />
          <Route path="/hotels" element={<ProtectedRoute><Hotels /></ProtectedRoute>}></Route>
          <Route path="/restaurants" element={<ProtectedRoute><Restaurants /></ProtectedRoute>}></Route>
          <Route path="/vacation-rentals" element={<ProtectedRoute><VacationRentals /></ProtectedRoute>}></Route>
          <Route path="/tripMembers" element={<ProtectedRoute><TripMembers /></ProtectedRoute>}></Route>
          <Route path="/pending-invites" element={<PendingInvites />} />
          <Route path="/recommended" element={<Recommended />} />
        </Routes>
      </Router>
      <ToastContainer position="top-center" autoClose={2000} />
    </AuthProvider>
  );
}

export default App;

