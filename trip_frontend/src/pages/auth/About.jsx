import React from 'react'
import Navbar from '../../components/Navbar'

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b to-green-100 text-gray-800">
      <Navbar />
      <section className="max-w-5xl mt-10 mx-auto px-6 py-16 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 mb-6">
          About Trip Planner
        </h1>
        <p className="text-lg leading-relaxed text-gray-700 mb-8">
          Welcome to <span className="font-semibold text-green-600">Trip Planner</span> — your ultimate travel companion!  
          We help you plan your journeys effortlessly, discover exciting destinations, and manage your trips in one place.
          Whether you’re exploring hidden gems, budgeting your travels, or coordinating group trips, we’ve got you covered.
        </p>

        <div className="bg-green-100 rounded-2xl shadow-md p-8 text-left">
          <h2 className="text-2xl font-semibold text-green-700 mb-4">Our Mission</h2>
          <p className="text-gray-700 mb-6">
            Our mission is to simplify travel planning by combining technology, convenience, and creativity.
            We believe every journey should be stress-free, memorable, and meaningful.
          </p>

          <h2 className="text-2xl font-semibold text-green-700 mb-4">What We Offer</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>🗺️ Easy trip planning and itinerary management</li>
            <li>💸 Smart budget tracking for your trips</li>
            <li>📍 Discovering top destinations and activities</li>
            <li>🤝 Collaborative planning with friends & family</li>
          </ul>
        </div>

        <div className="mt-12">
          <h3 className="text-2xl font-semibold text-green-700 mb-4">Why Choose Us?</h3>
          <p className="text-gray-700 max-w-3xl mx-auto">
            Because we’re travelers at heart. Trip Planner is designed by travel enthusiasts who understand the
            challenges of planning a perfect journey. With our user-friendly interface, AI-driven suggestions,
            and seamless trip management, you’ll never miss an adventure again!
          </p>
        </div>

        <div className="mt-16">
          <p className="text-gray-600 italic">
            “Travel far, plan smart, and make memories that last forever.” 🌿
          </p>
        </div>
      </section>
    </div>
  )
}

export default About

