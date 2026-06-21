import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import landing_page_image from "../../assets/landing_page_image.jpg";
import { motion } from "framer-motion"; 

function Home() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-gradient-to-b to-green-100">
      <Navbar />

      {/* Main Section */}
      <main className="flex flex-col items-center justify-center pt-24 md:pt-32 pb-20 px-6 text-center">
        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-4xl md:text-6xl font-extrabold text-green-800"
        >
          Where to next?
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-lg md:text-xl text-gray-700 mt-4 max-w-2xl"
        >
          Plan your perfect trip with ease — explore new destinations, build custom itineraries, and make every journey memorable.
        </motion.p>

        {/* Image */}
        <motion.img
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 1 }}
          src={landing_page_image}
          alt="Trip Planner"
          className="mt-10 rounded-3xl shadow-xl border-4 border-green-300 object-cover"
          style={{ height: "75vh", width: "85vw", maxWidth: "1200px" }}
        />

        {/* Call-to-Action Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-10 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition"
          onClick={()=> (localStorage.getItem("user")==null)?navigate("/login"):navigate("/trips")}
        >
          Plan Your Trip
        </motion.button>
      </main>
    </div>
  );
}

export default Home;



