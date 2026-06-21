import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { Menu, X } from "lucide-react"; 
import logo from "../assets/trip-planner-logo.png";

const Navbar = () => {
    let navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    
  return (
    <div>
      {/* Header Section */}
      <header className="flex items-center justify-between px-6 md:px-10 py-4 shadow-sm bg-white fixed top-0 left-0 w-full z-50">
        {/* Left: Logo */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate("/")}>
          <img src={logo} alt="Trip_Planner Logo" className="h-10 md:h-16" />
          <span className="hidden md:block text-2xl font-bold text-green-900"></span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex space-x-8 text-green-900 font-medium">
          <button className="hover:underline" onClick={() => navigate("/")}>Home</button>
          <button className="hover:underline" onClick={() => navigate("/about")}>About</button>
          <button className="hover:underline" onClick={() => navigate("/contact")}>Contact</button>
        </nav>

        {/* Right Side Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          <button
            className="bg-green-900 text-white px-5 py-2 rounded-full font-medium hover:bg-green-800 transition"
            onClick={() => navigate("/signup")}
          >
            Sign up
          </button>
          <button
            className="bg-green-900 text-white px-5 py-2 rounded-full font-medium hover:bg-green-800 transition"
            onClick={() => navigate("/login")}
          >
            Log in
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-md absolute top-16 left-0 w-full flex flex-col items-center py-4 space-y-4 z-40">
          <button onClick={() => {navigate("/"); setMenuOpen(false);}} className="text-green-900 font-medium hover:underline">
            Home
          </button>
          <button onClick={() => {navigate("/about"); setMenuOpen(false);}} className="text-green-900 font-medium hover:underline">
            About
          </button>
          <button onClick={() => {navigate("/contact"); setMenuOpen(false);}} className="text-green-900 font-medium hover:underline">
            Contact
          </button>
          <div className="flex space-x-3">
            <button
              className="bg-green-900 text-white px-4 py-2 rounded-full font-medium hover:bg-green-800 transition"
              onClick={() => {navigate("/signup"); setMenuOpen(false);}}
            >
              Sign up
            </button>
            <button
              className="bg-green-900 text-white px-4 py-2 rounded-full font-medium hover:bg-green-800 transition"
              onClick={() => {navigate("/login"); setMenuOpen(false);}}
            >
              Log in
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Navbar
