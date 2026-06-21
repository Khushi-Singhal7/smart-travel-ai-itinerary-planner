import React, { useState, useEffect } from "react";
import Navbar2 from "../../components/Navbar2";
import { motion } from "framer-motion";
import MapWithRoute from "../../components/MapWithRoute";
import { useNavigate } from "react-router-dom";

import {
  getTrips,
  deleteTrips,
  editTrips,
  createTrips,
  addItineraryItem,
  deleteItineraryItem,
  aiGeneratedItinerary,
  getWeatherForecast,
} from "../../api/tripApi";
import { toast } from "react-toastify";

const Trips = () => {
  const navigate = useNavigate();

  // --------------------- State ---------------------
  const [showForm, setShowForm] = useState(false);
  const [tripData, setTripData] = useState({
    title: "",
    startingCity: "",              // 🆕
    destination: "",
    days: "",
    budget: "",
    numberOfPassengers: "",
    preferences: [],
    preferredTransport: "AUTO",    // 🆕
  });

  const [itineraryItems, setItineraryItems] = useState([
    { dayNumber: "", activityDescription: "", estimatedCost: "", location: "" },
  ]);
  const [trips, setTrips] = useState([]);
  const [showTrips, setShowTrips] = useState(false);
  const [editingTripId, setEditingTripId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [currentLocation, setCurrentLocation] = useState(null);

  const [weatherData, setWeatherData] = useState([]);
  const [weatherCity, setWeatherCity] = useState("");
  const [loadingWeather, setLoadingWeather] = useState(false);

  // --------------------- Geolocation ---------------------
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setCurrentLocation({ lat: 28.6139, lng: 77.2090 }) // Delhi fallback
    );
  }, []);

  // --------------------- Fetch Weather ---------------------
  useEffect(() => {
    const fetchWeather = async () => {
      if (!tripData.destination) return;
      setLoadingWeather(true);
      try {
        const res = await getWeatherForecast(tripData.destination);
        setWeatherData(res.data || []);
        setWeatherCity(tripData.destination);
      } catch (err) {
        console.error("Weather fetch error:", err);
        setWeatherData([]);
      } finally {
        setLoadingWeather(false);
      }
    };
    fetchWeather();
  }, [tripData.destination]);

  // --------------------- Handlers ---------------------
  const handleViewMembers = (tripId) => {
    localStorage.setItem("tripId", tripId);
    toast.info("Trip selected!");
    navigate("/tripMembers");
  };

  const handleBookingRedirect = (transport) => {
    if (!transport) return;

    switch (transport) {
      case "TRAIN":
        window.open("https://www.irctc.co.in/nget/train-search", "_blank");
        break;

      case "FLIGHT":
        window.open("https://www.google.com/travel/flights", "_blank");
        break;

      case "CAB":
        window.open("https://www.uber.com/in/en/", "_blank");
        break;

      default:
        toast.info("No booking option available");
    }
  };

  const handleChange = (e) =>
    setTripData({ ...tripData, [e.target.name]: e.target.value });

  const handlePreferenceToggle = (pref) => {
    setTripData((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(pref)
        ? prev.preferences.filter((p) => p !== pref)
        : [...prev.preferences, pref],
    }));
  };

  const handleGenerateItinerary = async () => {
    if (!tripData.numberOfPassengers || tripData.numberOfPassengers < 1) {
      toast.error("Please enter number of passengers!");
      return;
    }

    if (!tripData.title || !tripData.destination || !tripData.days) {
      toast.error("Please fill Title, Destination, and Days before generating AI itinerary!");
      return;
    }

    setIsGenerating(true);
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser) {
        toast.error("User not found!");
        return;
      }

      let tripId = editingTripId;

      // Create trip if not exists
      if (!tripId) {
        const tripPayload = {
          title: tripData.title,
          startingCity: tripData.startingCity,          // ✅ ADD
          destination: tripData.destination,
          days: parseInt(tripData.days),
          budget: parseFloat(tripData.budget || 0),
          numberOfPassengers: parseInt(tripData.numberOfPassengers),
          preferences: tripData.preferences.join(", "),
          preferredTransport: tripData.preferredTransport // ✅ ADD
        };

        const tripResponse = await createTrips(savedUser.id, tripPayload);
        tripId = tripResponse.data.id;
        setEditingTripId(tripId);
        toast.success("Trip created before AI itinerary!");
      }

      // AI itinerary payload
      const payload = {
        tripId,
        startingCity: tripData.startingCity,           // 🆕
        destination: tripData.destination,
        days: parseInt(tripData.days),
        budget: parseFloat(tripData.budget || 0),
        numberOfPassengers: parseInt(tripData.numberOfPassengers),
        preferences: tripData.preferences.join(", "),
        preferredTransport: tripData.preferredTransport // 🆕
      };

      const result = await aiGeneratedItinerary(payload);

      if (result && result.items && result.items.length > 0) {
        const existing = itineraryItems.map((i) =>
          i.activityDescription?.trim().toLowerCase()
        );
        const newItems = result.items.filter(
          (item) => !existing.includes(item.activityDescription.trim().toLowerCase())
        );

        if (newItems.length === 0) {
          toast.info("Itinerary already exists, no new items added!");
          return;
        }

        const savedItems = [];
        for (const item of newItems) {
          const itemPayload = {
            dayNumber: item.dayNumber,
            activityDescription: item.activityDescription,
            estimatedCost: item.estimatedCost,
            location: item.location || "",
          };
          const savedItem = await addItineraryItem(tripId, itemPayload);
          savedItems.push({ ...itemPayload, id: savedItem.data.id });
        }

        setItineraryItems((prev) => [...prev, ...savedItems]);
        toast.success("AI-generated itinerary added!");
      } else {
        toast.info("No AI itinerary returned.");
      }
    } catch (err) {
      console.error("AI Itinerary Error:", err.response?.data || err.message);
      toast.error("Failed to generate itinerary!");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleItineraryChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...itineraryItems];
    updated[index][name] = value;
    setItineraryItems(updated);
  };

  const handleAddItinerary = () =>
    setItineraryItems([
      ...itineraryItems,
      { dayNumber: "", activityDescription: "", estimatedCost: "", location: "" },
    ]);

  const handleRemoveItinerary = async (index, itemId) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (itemId && savedUser) {
        await deleteItineraryItem(itemId, editingTripId);
        toast.info("Itinerary item deleted!");
      }
      setItineraryItems(itineraryItems.filter((_, i) => i !== index));
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete itinerary item!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser) return;

      const tripPayload = {
        title: tripData.title,
        startingCity: tripData.startingCity,           // 🆕
        destination: tripData.destination,
        days: parseInt(tripData.days),
        budget: parseFloat(tripData.budget),
        numberOfPassengers: parseInt(tripData.numberOfPassengers),
        preferences: tripData.preferences.join(", "),
        preferredTransport: tripData.preferredTransport // 🆕
      };

      let tripResponse;
      if (editingTripId) {
        tripResponse = await editTrips(editingTripId, savedUser.id, tripPayload);
        toast.info("Trip updated successfully!");
      } else {
        tripResponse = await createTrips(savedUser.id, tripPayload);
        toast.success("Trip created successfully!");
      }

      const tripId = tripResponse.data.id;

      // Save itinerary
      for (const item of itineraryItems) {
        const payload = {
          dayNumber: parseInt(item.dayNumber),
          activityDescription: item.activityDescription,
          estimatedCost: parseFloat(item.estimatedCost || 0),
          location: item.location,
        };
        await addItineraryItem(tripId, payload);
      }

      // Reset form
      setTripData({
        title: "",
        startingCity: "",          // ✅ ADD
        destination: "",
        days: "",
        budget: "",
        numberOfPassengers: "",
        preferences: [],
        preferredTransport: "AUTO" // ✅ ADD
      });
      setItineraryItems([{ dayNumber: "", activityDescription: "", estimatedCost: "", location: "" }]);
      setShowForm(false);
      setEditingTripId(null);
      handleGetTrips();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    }
  };

  const handleGetTrips = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser) return;
      const response = await getTrips(savedUser.id);
      setTrips(response.data);
      setShowTrips(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch trips!");
    }
  };

  const handleDeleteTrip = async (tripId) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser) return;
      await deleteTrips(tripId, savedUser.id);
      toast.info("Trip deleted successfully!");
      setTrips(trips.filter((trip) => trip.id !== tripId));
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete trip!");
    }
  };

  const handleEditTrip = (trip) => {
    setTripData({
      title: trip.title,
      startingCity: trip.startingCity || "",          // 🆕
      destination: trip.destination,
      days: trip.days,
      budget: trip.budget,
      numberOfPassengers: trip.numberOfPassengers,
      preferences: trip.preferences ? trip.preferences.split(", ") : [],
      preferredTransport: trip.preferredTransport || "AUTO" // 🆕
    });

    setItineraryItems(
      trip.itineraryItems && trip.itineraryItems.length > 0
        ? trip.itineraryItems.map((item) => ({
          id: item.id,
          dayNumber: item.dayNumber ?? "",
          activityDescription: item.activityDescription ?? "",
          estimatedCost: item.estimatedCost ?? "",
          location: item.location ?? "",
        }))
        : [{ dayNumber: "", activityDescription: "", estimatedCost: "", location: "" }]
    );
    setEditingTripId(trip.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --------------------- Render ---------------------
  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── Global styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

        /* Sky gradient background */
        .navica-bg {
          background: linear-gradient(160deg, #c9d8f5 0%, #d8d0f0 30%, #e8d5f0 55%, #f5dde8 80%, #fde8d8 100%);
          min-height: 100vh;
        }

        /* Floating cloud blobs */
        @keyframes drift { 0%,100%{transform:translateX(0) scale(1)} 50%{transform:translateX(18px) scale(1.04)} }
        .cloud-blob { position:fixed; border-radius:50%; filter:blur(70px); pointer-events:none; opacity:.55; }
        .cloud-blob-1 { width:520px; height:320px; background:rgba(255,255,255,0.75); top:-60px; left:-80px; animation:drift 14s ease-in-out infinite; }
        .cloud-blob-2 { width:400px; height:240px; background:rgba(255,255,255,0.65); top:80px; right:-60px; animation:drift 18s ease-in-out infinite 3s; }
        .cloud-blob-3 { width:350px; height:200px; background:rgba(255,255,255,0.55); bottom:15%; left:10%; animation:drift 22s ease-in-out infinite 6s; }

        /* Glass card */
        .n-card {
          background: rgba(255,255,255,0.72);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.9);
          border-radius: 24px;
          box-shadow: 0 8px 40px rgba(100,80,180,0.10), 0 1px 0 rgba(255,255,255,0.8) inset;
          transition: transform .25s, box-shadow .25s;
        }
        .n-card:hover { transform: translateY(-4px); box-shadow: 0 20px 56px rgba(100,80,180,0.16); }

        /* Inputs */
        .n-input {
          width:100%; padding:12px 16px; border-radius:12px; font-size:14px; font-family:inherit;
          background:rgba(255,255,255,0.8); border:1.5px solid rgba(180,160,240,0.35);
          color:#1e1b4b; outline:none; transition:border .2s,box-shadow .2s; box-sizing:border-box;
        }
        .n-input::placeholder { color:rgba(100,80,180,0.4); }
        .n-input:focus { border-color:#818cf8; box-shadow:0 0 0 3px rgba(129,140,248,0.18); background:#fff; }
        .n-input option { background:#fff; color:#1e1b4b; }

        /* Buttons */
        .n-btn-primary {
          padding:13px 30px; border-radius:999px; border:none; cursor:pointer; font-weight:700;
          font-size:15px; font-family:inherit; letter-spacing:.2px; transition:all .2s;
          background: linear-gradient(135deg,#6366f1,#8b5cf6,#a855f7);
          color:#fff; box-shadow:0 4px 20px rgba(99,102,241,0.38);
        }
        .n-btn-primary:hover { transform:scale(1.04); box-shadow:0 6px 28px rgba(139,92,246,0.5); }

        .n-btn-sky {
          padding:13px 28px; border-radius:999px; cursor:pointer; font-weight:700;
          font-size:15px; font-family:inherit; transition:all .2s;
          background:rgba(255,255,255,0.75); border:1.5px solid rgba(255,255,255,0.95);
          color:#4f46e5; box-shadow:0 2px 12px rgba(99,102,241,0.14);
        }
        .n-btn-sky:hover { background:#fff; box-shadow:0 4px 20px rgba(99,102,241,0.22); transform:scale(1.03); }

        .n-btn-ghost {
          padding:10px 20px; border-radius:999px; cursor:pointer; font-weight:600;
          font-size:13px; font-family:inherit; transition:all .2s;
          background:rgba(255,255,255,0.6); border:1.5px solid rgba(99,102,241,0.25); color:#6366f1;
        }
        .n-btn-ghost:hover { background:#fff; border-color:#6366f1; }

        .n-btn-danger {
          padding:10px 20px; border-radius:999px; cursor:pointer; font-weight:600;
          font-size:13px; font-family:inherit; transition:all .2s;
          background:rgba(255,255,255,0.6); border:1.5px solid rgba(239,68,68,0.3); color:#dc2626;
        }
        .n-btn-danger:hover { background:#fff; border-color:#ef4444; }

        .n-btn-blue {
          padding:10px 20px; border-radius:999px; cursor:pointer; font-weight:600;
          font-size:13px; font-family:inherit; transition:all .2s;
          background:rgba(255,255,255,0.6); border:1.5px solid rgba(59,130,246,0.3); color:#2563eb;
        }
        .n-btn-blue:hover { background:#fff; border-color:#3b82f6; }

        /* Preference chips */
        .n-chip {
          padding:8px 18px; border-radius:999px; font-size:13px; font-weight:500; cursor:pointer;
          border:1.5px solid rgba(99,102,241,0.25); background:rgba(255,255,255,0.65); color:#4f46e5;
          transition:all .2s; font-family:inherit;
        }
        .n-chip:hover { background:#fff; border-color:#6366f1; }
        .n-chip.on {
          background:linear-gradient(135deg,#6366f1,#a855f7); color:#fff; border-color:transparent;
          box-shadow:0 3px 14px rgba(99,102,241,0.38);
        }

        /* Tag pills on trip cards */
        .n-tag {
          display:inline-block; padding:3px 12px; border-radius:999px; font-size:11px; font-weight:600;
          background:linear-gradient(135deg,rgba(99,102,241,0.12),rgba(168,85,247,0.12));
          color:#6d28d9; border:1px solid rgba(99,102,241,0.2);
        }

        /* Itinerary */
        .n-itin-summary {
          cursor:pointer; padding:10px 14px; font-size:13px; color:#4f46e5; font-weight:500;
          display:flex; justify-content:space-between; align-items:center;
          background:rgba(99,102,241,0.05); transition:background .2s;
        }
        .n-itin-summary:hover { background:rgba(99,102,241,0.1); }
        details>summary { list-style:none; } details>summary::-webkit-details-marker { display:none; }

        /* Scrollbar */
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:rgba(99,102,241,0.05); }
        ::-webkit-scrollbar-thumb { background:rgba(99,102,241,0.25); border-radius:99px; }
      `}</style>

      {/* ── Sky background ── */}
      <div className="navica-bg" style={{ position: "fixed", inset: 0, zIndex: -1 }} />
      <div className="cloud-blob cloud-blob-1" style={{ zIndex: 0 }} />
      <div className="cloud-blob cloud-blob-2" style={{ zIndex: 0 }} />
      <div className="cloud-blob cloud-blob-3" style={{ zIndex: 0 }} />

      <Navbar2 />

      {/* ── Hero ── */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 pt-28 pb-16 min-h-[440px]">
        {/* Rating badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.82)", border: "1px solid rgba(255,255,255,0.95)", borderRadius: 999, padding: "6px 16px", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
        >
          ⭐ 5 stars <span style={{ color: "#9ca3af", fontWeight: 400 }}>5,000+ reviews</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .1 }}
          style={{ fontSize: "clamp(28px,6vw,58px)", fontWeight: 900, lineHeight: 1.12, color: "#111827", margin: "0 0 18px", maxWidth: 700, letterSpacing: "-1.5px" }}
        >
          Experience the future<br />
          of travel with{" "}
          <span style={{ background: "linear-gradient(90deg,#6366f1,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            AI ✈️
          </span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}
          style={{ color: "#4b5563", fontSize: "clamp(14px,2vw,17px)", maxWidth: 500, lineHeight: 1.75, marginBottom: 32 }}
        >
          Plan your perfect journey and add daily itineraries — powered by AI!
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45 }}
          style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}
        >
          <motion.button whileHover={{ scale: 1.05 }} className="n-btn-primary" onClick={() => setShowForm(true)}>
            {editingTripId ? "✏️ Edit Trip" : "🗺️ Start Planning"}
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} className="n-btn-sky" onClick={handleGetTrips}>
            📋 My Trips
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} className="n-btn-sky" onClick={() => navigate("/recommended")}>
            🌟 Recommended
          </motion.button>
        </motion.div>
      </div>

      {/* ── Trip Form ── */}
      {showForm && (
        <motion.div
          className="n-card"
          style={{ maxWidth: 780, margin: "0 auto 80px", padding: "clamp(20px,5vw,44px)", position: "relative", zIndex: 10, marginLeft: "auto", marginRight: "auto" }}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}
        >
          <h2 style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(20px,4vw,28px)", marginBottom: 28, color: "#1e1b4b" }}>
            {editingTripId ? "✏️ Edit Your Trip" : "🌍 Build Your Personalized Trip"}
          </h2>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* Details grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14 }}>
              <input type="text" name="title" value={tripData.title} onChange={handleChange} placeholder="Trip Title" className="n-input" required />
              <input type="text" name="startingCity" value={tripData.startingCity} onChange={handleChange} placeholder="Starting City (e.g. Delhi)" className="n-input" required />
              <select name="preferredTransport" value={tripData.preferredTransport} onChange={handleChange} className="n-input">
                <option value="AUTO">🤖 Let AI Decide</option>
                <option value="FLIGHT">✈️ Flight</option>
                <option value="TRAIN">🚆 Train</option>
                <option value="CAB">🚕 Cab</option>
              </select>
              <input type="text" name="destination" value={tripData.destination} onChange={handleChange} placeholder="Destination" className="n-input" required />
              <input type="number" name="days" value={tripData.days} onChange={handleChange} placeholder="Days" className="n-input" required />
              <input type="number" name="numberOfPassengers" value={tripData.numberOfPassengers} onChange={handleChange} placeholder="Passengers" min={1} max={20} className="n-input" required />
              <input type="number" name="budget" value={tripData.budget} onChange={handleChange} placeholder="Budget (₹)" className="n-input" required />
            </div>

            {/* Preferences */}
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", marginBottom: 12 }}>🎯 Travel Preferences</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {["Adventure", "Food", "Relax", "Culture", "Nature", "Shopping"].map((pref) => (
                  <button type="button" key={pref} onClick={() => handlePreferenceToggle(pref)}
                    className={`n-chip ${tripData.preferences.includes(pref) ? "on" : ""}`}>
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            {/* AI generate */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button type="button" onClick={handleGenerateItinerary}
                disabled={isGenerating || !tripData.numberOfPassengers}
                style={{
                  padding: "12px 30px", borderRadius: 999, fontWeight: 700, fontSize: 15, border: "none",
                  cursor: isGenerating ? "not-allowed" : "pointer", fontFamily: "inherit",
                  background: isGenerating ? "rgba(200,200,220,0.4)" : "linear-gradient(135deg,#6366f1,#a855f7)",
                  color: isGenerating ? "#9ca3af" : "#fff",
                  boxShadow: isGenerating ? "none" : "0 4px 20px rgba(99,102,241,0.38)",
                  transition: "all .2s"
                }}>
                {isGenerating ? "⏳ Generating..." : "🤖 Build Itinerary with AI"}
              </button>
            </div>

            {/* Itinerary rows */}
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", marginBottom: 14 }}>📅 Itinerary (Day-wise Plan)</p>
              {itineraryItems.map((item, index) => (
                <div key={index} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginBottom: 12, padding: 14, background: "rgba(99,102,241,0.05)", borderRadius: 14, border: "1.5px solid rgba(99,102,241,0.15)" }}>
                  <input type="number" name="dayNumber" value={item.dayNumber ?? ""} onChange={(e) => handleItineraryChange(index, e)} placeholder="Day #" className="n-input" required />
                  <input type="text" name="activityDescription" value={item.activityDescription ?? ""} onChange={(e) => handleItineraryChange(index, e)} placeholder="Activity" className="n-input" required />
                  <input type="number" name="estimatedCost" value={item.estimatedCost ?? ""} onChange={(e) => handleItineraryChange(index, e)} placeholder="Cost (₹)" className="n-input" />
                  <input type="text" name="location" value={item.location ?? ""} onChange={(e) => handleItineraryChange(index, e)} placeholder="Location" className="n-input" />
                  <button type="button" onClick={() => handleRemoveItinerary(index, item.id)}
                    style={{ gridColumn: "1/-1", textAlign: "right", background: "none", border: "none", color: "#dc2626", fontSize: 13, cursor: "pointer", textDecoration: "underline", fontFamily: "inherit" }}>
                    Remove
                  </button>
                </div>
              ))}
              <button type="button" onClick={handleAddItinerary} className="n-btn-ghost" style={{ marginTop: 4 }}>
                + Add Another Day
              </button>
            </div>

            {/* Weather */}
            {tripData.destination && (
              <div style={{ padding: 18, borderRadius: 16, background: "rgba(219,234,254,0.5)", border: "1.5px solid rgba(147,197,253,0.4)" }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: "#1d4ed8", marginBottom: 14 }}>🌤️ 5-Day Weather Forecast for {weatherCity}</p>
                {loadingWeather ? (
                  <p style={{ color: "#3b82f6", fontSize: 14 }}>Loading weather...</p>
                ) : weatherData.length > 0 ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))", gap: 10 }}>
                    {weatherData.map((day, idx) => (
                      <div key={idx} style={{ background: "rgba(255,255,255,0.8)", borderRadius: 12, padding: "12px 8px", textAlign: "center", border: "1px solid rgba(147,197,253,0.35)", boxShadow: "0 2px 8px rgba(59,130,246,0.08)" }}>
                        <p style={{ fontWeight: 600, fontSize: 12, color: "#1e40af", marginBottom: 4 }}>{day.split("→")[0]}</p>
                        <p style={{ fontSize: 12, color: "#3b82f6" }}>{day.split("→")[1]}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#9ca3af", fontSize: 13 }}>Weather data not available</p>
                )}
              </div>
            )}

            {/* Submit */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button type="submit" className="n-btn-primary" style={{ minWidth: 180, marginTop: 6 }}>
                {editingTripId ? "💾 Update Trip" : "🚀 Create Trip"}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* ── Trips List ── */}
      {showTrips && (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 16px 80px", position: "relative", zIndex: 10 }}>
          <motion.h2
            initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", fontWeight: 900, fontSize: "clamp(22px,5vw,38px)", marginBottom: 40, color: "#1e1b4b", letterSpacing: "-1px" }}
          >
            ✈️ Your Planned Trips
          </motion.h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(340px,100%),1fr))", gap: 24 }}>
            {trips.map((trip) => (
              <motion.div key={trip.id} whileHover={{ scale: 1.02 }} className="n-card">
                <div style={{ padding: "clamp(16px,4vw,24px)" }}>

                  {/* Transport */}
                  {trip.recommendedTransport && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#4f46e5", background: "rgba(99,102,241,0.1)", padding: "4px 12px", borderRadius: 999, border: "1px solid rgba(99,102,241,0.2)" }}>
                        🤖 AI: {trip.recommendedTransport}
                      </span>
                      <button onClick={() => handleBookingRedirect(trip.recommendedTransport)}
                        style={{ padding: "6px 16px", borderRadius: 999, background: "linear-gradient(135deg,#3b82f6,#6366f1)", border: "none", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 2px 10px rgba(99,102,241,0.3)", transition: "all .2s" }}>
                        Book {trip.recommendedTransport} 🚀
                      </button>
                    </div>
                  )}

                  {/* Title */}
                  <h4 style={{ fontWeight: 800, fontSize: "clamp(16px,3vw,20px)", color: "#1e1b4b", marginBottom: 6 }}>
                    {trip.title}
                  </h4>

                  {/* Meta */}
                  <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>
                    📅 {trip.days} Days &nbsp;·&nbsp; 👥 {trip.numberOfPassengers} Passengers &nbsp;·&nbsp; 💰 ₹{trip.budget}
                  </p>

                  {/* Preference tags */}
                  {trip.preferences && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                      {trip.preferences.split(",").map((pref, i) => (
                        <span key={i} className="n-tag">{pref.trim()}</span>
                      ))}
                    </div>
                  )}

                  {/* Itinerary */}
                  {trip.itineraryItems && trip.itineraryItems.length > 0 && (
                    <div style={{ background: "rgba(99,102,241,0.04)", borderRadius: 14, border: "1.5px solid rgba(99,102,241,0.15)", marginBottom: 16, overflow: "hidden" }}>
                      <p style={{ fontWeight: 700, fontSize: 13, color: "#4f46e5", padding: "10px 14px", borderBottom: "1px solid rgba(99,102,241,0.1)", margin: 0 }}>
                        📋 Itinerary Overview
                      </p>
                      <div style={{ maxHeight: 220, overflowY: "auto", padding: "4px 0" }}>
                        {trip.itineraryItems.map((item) => (
                          <details key={item.id} style={{ borderBottom: "1px solid rgba(99,102,241,0.08)" }}>
                            <summary className="n-itin-summary">
                              <span>Day {item.dayNumber}: {item.activityDescription}</span>
                              <span style={{ fontSize: 11, color: "#9ca3af" }}>▼</span>
                            </summary>
                            <div style={{ padding: "10px 14px", fontSize: 13, color: "#374151" }}>
                              {item.location && <p style={{ marginBottom: 4 }}>📍 <strong style={{ color: "#4f46e5" }}>{item.location}</strong></p>}
                              {item.estimatedCost && <p style={{ marginBottom: 8, color: "#6b7280" }}>💰 Est. Cost: ₹{item.estimatedCost}</p>}
                              {currentLocation && item.location && (
                                <div style={{ marginTop: 10 }}>
                                  <MapWithRoute origin={currentLocation} destinationAddress={item.location} />
                                </div>
                              )}
                            </div>
                          </details>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <button onClick={() => handleEditTrip(trip)} className="n-btn-ghost" style={{ flex: 1 }}>Edit ✏️</button>
                    <button onClick={() => handleViewMembers(trip.id)} className="n-btn-blue" style={{ flex: 1 }}>Members 👥</button>
                    <button onClick={() => handleDeleteTrip(trip.id)} className="n-btn-danger" style={{ flex: 1 }}>Delete 🗑️</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Trips;

