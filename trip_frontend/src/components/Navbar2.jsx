import React, { useState } from "react";
import axios from "axios";
import { Bell } from "lucide-react";
import { useEffect } from "react";
import { Search, Menu, X, LogOut } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/trip-planner-logo.png";

const Navbar2 = () => {
  const [pendingCount, setPendingCount] = useState(0);

  const loggedInUser = JSON.parse(localStorage.getItem("user"));
  const userEmail = loggedInUser?.email;

  useEffect(() => {
  if (!userEmail) return;

  const tripId = localStorage.getItem("tripId");
  if (!tripId) return;

  axios
    .get(
      `http://localhost:8080/trips/${tripId}/members/pending?userEmail=${userEmail}`
    )
    .then((res) => {
      setPendingCount(Array.isArray(res.data) ? res.data.length : 0);
    })
    .catch((err) => {
      console.error("Pending invite fetch failed", err);
      setPendingCount(0);
    });
}, [userEmail]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Bottom and top links
  const bottomLinks = [
    { name: "Hotels", path: "/hotels" },
    { name: "Restaurants", path: "/restaurants" },
    { name: "Vacation Rentals", path: "/vacation-rentals" },
    { name: "TripCollaboration", path: "/tripMembers" },
  { name: "Pending Invites", path: "/pending-invites" } 
  ];

  const topLinks = [
    { name: "Expenses", path: "/expenses" },
    { name: "Trips", path: "/trips" },
    { name: "Review", path: "/review" },
  ];

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setIsMenuOpen(false);
    navigate("/login");
  };

  return (
    <nav className="w-full bg-white shadow-md fixed top-0 left-0 z-50">
      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <img src={logo} alt="Trip Planner Logo" className="h-10 md:h-14" />
        </div>

        {/* Search Bar (Desktop) */}
        <div className="hidden md:flex items-center bg-gray-100 px-4 py-2 rounded-full w-[40%]">
          <Search size={20} className="text-green-900 mr-2" />
          <input
            type="text"
            placeholder="Search destinations, hotels..."
            className="bg-transparent outline-none text-gray-700 w-full"
          />
        </div>

        {/* Desktop Top Menu */}
        <div className="hidden md:flex items-center space-x-6 font-semibold text-green-900">
          {topLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`pb-1 transition-all duration-200 ${isActive
                  ? "border-b-2 border-green-900 text-green-900"
                  : "hover:text-green-700"
                  }`}
              >
                {link.name}
              </Link>
            );
          })}
          <Link to="/pending-invites" className="relative">
            <Bell size={22} className="cursor-pointer hover:text-green-700" />

            {pendingCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </Link>

        </div>


        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-green-900"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <div className="flex items-center bg-gray-100 px-4 py-2 rounded-full shadow-sm">
          <Search size={20} className="text-green-900 mr-2" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-gray-700 w-full"
          />
        </div>
      </div>

      {/* Bottom Links (Desktop Only) */}
      <div className="hidden md:flex justify-center items-center gap-6 py-3 font-semibold text-sm text-green-900 bg-white">

        {bottomLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-2 transition-all duration-200 ${isActive
                ? "border-b-2 border-green-900 text-green-900"
                : "hover:border-b-2 hover:border-green-300 hover:text-green-700"
                }`}
            >
              {link.name}
            </Link>
          );
        })}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1 text-green-900 hover:text-green-700 transition-all duration-200 ml-3"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      {/* Backdrop for Mobile Menu */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm md:hidden z-40"
          onClick={() => setIsMenuOpen(false)}
        ></div>
      )}

      {/* Slide-in Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-3/4 max-w-sm bg-white shadow-2xl transform transition-transform duration-500 ease-in-out md:hidden z-50 ${isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-green-900 text-lg font-semibold">Menu</h2>
          <button onClick={() => setIsMenuOpen(false)}>
            <X size={26} className="text-green-900" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-green-900 font-medium">
          {/* Top Links */}
          <div className="flex flex-col gap-2">
            {topLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md transition-all duration-200 ${isActive
                    ? "bg-green-100 text-green-900 font-semibold"
                    : "hover:bg-green-50 hover:text-green-700"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <Link
  to="/pending-invites"
  onClick={() => setIsMenuOpen(false)}
  className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-green-50"
>
  <span className="flex items-center gap-2">
    <Bell size={18} />
    Pending Invites
  </span>

  {pendingCount > 0 && (
    <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
      {pendingCount}
    </span>
  )}
</Link>
            
          </div>

          <div className="border-t border-gray-200 my-3"></div>

          {/* Bottom Links */}
          <div className="flex flex-col gap-2">
            {bottomLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md transition-all duration-200 ${isActive
                    ? "bg-green-100 text-green-900 font-semibold"
                    : "hover:bg-green-50 hover:text-green-700"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Logout (Mobile) */}
          <button
            onClick={handleLogout}
            className="mt-3 flex items-center gap-2 px-3 py-2 rounded-md text-red-600 hover:bg-red-50 transition-all duration-200 font-semibold"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar2;
