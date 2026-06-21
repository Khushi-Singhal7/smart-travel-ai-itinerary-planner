import React, { useState, useMemo } from "react";
import { MapPin, Star, X, Search } from "lucide-react";
import Navbar2 from "../../components/Navbar2";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MOCK_RENTALS = [
  { name: "Luxury Villa with Pool", vicinity: "Vasant Kunj, New Delhi", rating: 4.8, price_level: 3, city: "delhi", geometry: { location: { lat: 28.5245, lng: 77.1500 } }, photos: [{ url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80" }], open_now: true, user_ratings_total: 320, type: "Villa" },
  { name: "Cozy Studio Apartment", vicinity: "Hauz Khas Village, New Delhi", rating: 4.4, price_level: 1, city: "delhi", geometry: { location: { lat: 28.5494, lng: 77.2001 } }, photos: [{ url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80" }], open_now: true, user_ratings_total: 580, type: "Apartment" },
  { name: "Heritage Haveli Stay", vicinity: "Chandni Chowk, Old Delhi", rating: 4.6, price_level: 2, city: "delhi", geometry: { location: { lat: 28.6562, lng: 77.2300 } }, photos: [{ url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80" }], open_now: true, user_ratings_total: 190, type: "Haveli" },
  { name: "Sea-View Penthouse", vicinity: "Bandra West, Mumbai", rating: 4.9, price_level: 3, city: "mumbai", geometry: { location: { lat: 19.0596, lng: 72.8295 } }, photos: [{ url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80" }], open_now: true, user_ratings_total: 410, type: "Penthouse" },
  { name: "Beachside Cottage", vicinity: "Juhu Beach, Mumbai", rating: 4.5, price_level: 2, city: "mumbai", geometry: { location: { lat: 19.0988, lng: 72.8267 } }, photos: [{ url: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600&q=80" }], open_now: true, user_ratings_total: 670, type: "Cottage" },
  { name: "Budget Studio Flat", vicinity: "Andheri East, Mumbai", rating: 4.0, price_level: 1, city: "mumbai", geometry: { location: { lat: 19.1136, lng: 72.8697 } }, photos: [{ url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80" }], open_now: false, user_ratings_total: 230, type: "Apartment" },
  { name: "Garden Bungalow", vicinity: "Koramangala, Bangalore", rating: 4.7, price_level: 3, city: "bangalore", geometry: { location: { lat: 12.9352, lng: 77.6245 } }, photos: [{ url: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80" }], open_now: true, user_ratings_total: 290, type: "Bungalow" },
  { name: "Modern Loft Space", vicinity: "Whitefield, Bangalore", rating: 4.3, price_level: 2, city: "bangalore", geometry: { location: { lat: 12.9698, lng: 77.7500 } }, photos: [{ url: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=600&q=80" }], open_now: true, user_ratings_total: 450, type: "Loft" },
  { name: "Backpacker Shared Space", vicinity: "HSR Layout, Bangalore", rating: 4.1, price_level: 1, city: "bangalore", geometry: { location: { lat: 12.9116, lng: 77.6389 } }, photos: [{ url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&q=80" }], open_now: false, user_ratings_total: 780, type: "Hostel" },
  { name: "Royal Palace Suite", vicinity: "C-Scheme, Jaipur", rating: 4.8, price_level: 3, city: "jaipur", geometry: { location: { lat: 26.9124, lng: 75.7873 } }, photos: [{ url: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=600&q=80" }], open_now: true, user_ratings_total: 350, type: "Suite" },
  { name: "Rooftop Apartment", vicinity: "Pink City, Jaipur", rating: 4.4, price_level: 2, city: "jaipur", geometry: { location: { lat: 26.9239, lng: 75.8267 } }, photos: [{ url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80" }], open_now: true, user_ratings_total: 510, type: "Apartment" },
  { name: "Desert Camp Stay", vicinity: "Amer Road, Jaipur", rating: 4.6, price_level: 2, city: "jaipur", geometry: { location: { lat: 26.9855, lng: 75.8513 } }, photos: [{ url: "https://images.unsplash.com/photo-1618767689160-da3fb810aad7?w=600&q=80" }], open_now: true, user_ratings_total: 190, type: "Camp" },
  // Bareilly
  { name: "Riverside Farmhouse", vicinity: "Rampur Road, Bareilly, UP", rating: 4.5, price_level: 2, city: "bareilly", geometry: { location: { lat: 28.3800, lng: 79.4500 } }, photos: [{ url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80" }], open_now: true, user_ratings_total: 210, type: "Farmhouse" },
  { name: "City Center Flat", vicinity: "CB Ganj, Bareilly, UP", rating: 4.2, price_level: 1, city: "bareilly", geometry: { location: { lat: 28.3590, lng: 79.4220 } }, photos: [{ url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80" }], open_now: true, user_ratings_total: 430, type: "Apartment" },
  { name: "Green View Cottage", vicinity: "Civil Lines, Bareilly, UP", rating: 4.4, price_level: 2, city: "bareilly", geometry: { location: { lat: 28.3670, lng: 79.4304 } }, photos: [{ url: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600&q=80" }], open_now: false, user_ratings_total: 150, type: "Cottage" },
];

const PRICE_LABELS = { 1: "Budget", 2: "Mid-range", 3: "Luxury" };

const VacationRentals = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [rentals, setRentals] = useState([]);
  const [selectedRental, setSelectedRental] = useState(null);
  const [center, setCenter] = useState({ lat: 28.6139, lng: 77.209 });
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [filters, setFilters] = useState({ priceLevel: "", rating: "" });

  const fetchRentals = () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(true);
    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();
      let fetched = MOCK_RENTALS.filter((r) =>
        r.city.includes(query) || r.vicinity.toLowerCase().includes(query) || r.name.toLowerCase().includes(query)
      );
      if (fetched.length === 0) fetched = [...MOCK_RENTALS];
      if (filters.rating) fetched = fetched.filter((r) => r.rating >= parseFloat(filters.rating));
      if (filters.priceLevel) fetched = fetched.filter((r) => r.price_level === parseInt(filters.priceLevel));
      if (fetched[0]?.geometry?.location) setCenter(fetched[0].geometry.location);
      setRentals(fetched);
      setLoading(false);
    }, 700);
  };

  const buildAirbnbUrl = (rental) => {
    const query = encodeURIComponent(`${rental?.name || ""} ${rental?.vicinity || ""}`.trim());
    return `https://www.airbnb.co.in/s/${query}/homes`;
  };

  const handleBookOnAirbnb = (e, rental) => {
    e.stopPropagation();
    window.open(buildAirbnbUrl(rental), "_blank");
  };

  const mapCenter = useMemo(() => [center.lat, center.lng], [center.lat, center.lng]);

  return (
    <div className="w-full min-h-screen font-sans">
      <style>{`
        .leaflet-pane { z-index: 1 !important; }
        .leaflet-top, .leaflet-bottom { z-index: 2 !important; }
        .leaflet-control { z-index: 2 !important; }
      `}</style>
      <Navbar2 />
      <div className="pt-[120px]" />

      {/* Hero Section */}
      <div
        className="relative h-[450px] sm:h-[500px] bg-cover bg-center flex flex-col justify-center items-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80')" }}
      >
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative text-center text-white px-4 w-full max-w-5xl">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-3 leading-tight">Find Holiday Rentals Across India</h1>
          <p className="text-white/70 mb-8 text-sm">Try: Delhi, Mumbai, Bangalore, Jaipur, Bareilly</p>

          <div className="flex flex-col md:flex-row bg-white rounded-2xl shadow-xl overflow-hidden w-full mx-auto">
            <div className="flex items-center gap-2 px-4 py-3 flex-1 border-b md:border-b-0 md:border-r">
              <MapPin className="text-green-600 flex-shrink-0" size={20} />
              <input type="text" placeholder="Where do you want to go?" className="outline-none w-full text-gray-700 placeholder-gray-500 text-sm md:text-base" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fetchRentals()} />
            </div>
            <button onClick={fetchRentals} className="bg-green-800 hover:bg-green-700 text-white font-semibold px-6 py-3 text-sm md:text-base md:rounded-r-2xl">
              Find holiday rentals
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 py-6 px-6 md:px-16 flex flex-wrap justify-center gap-6 items-center border-b border-gray-200">
        <select className="px-4 py-2 rounded-md border bg-white" value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}>
          <option value="">All Ratings</option>
          <option value="4">4⭐ and above</option>
          <option value="3">3⭐ and above</option>
        </select>
        <select className="px-4 py-2 rounded-md border bg-white" value={filters.priceLevel} onChange={(e) => setFilters({ ...filters, priceLevel: e.target.value })}>
          <option value="">All Prices</option>
          <option value="1">Budget</option>
          <option value="2">Mid-range</option>
          <option value="3">Luxury</option>
        </select>
        <button onClick={fetchRentals} className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition">Apply Filters</button>
      </div>

      {/* Results */}
      <div className="px-6 md:px-20 py-10 bg-gray-50">
        {loading ? (
          <p className="text-center text-lg text-gray-600 py-20">Searching rentals in <strong>{searchQuery}</strong>...</p>
        ) : rentals.length > 0 ? (
          <>
            <h2 className="text-2xl font-bold text-center mb-8">
              Vacation Rentals near <span className="text-green-600">{searchQuery}</span>
              <span className="text-gray-500 text-base font-normal ml-2">({rentals.length} found)</span>
            </h2>

            {/* Leaflet Map */}
            <div className="rounded-2xl overflow-hidden shadow-md mb-10" style={{ height: 400 }}>
              <MapContainer center={mapCenter} zoom={13} style={{ width: "100%", height: "100%" }} key={`${center.lat}-${center.lng}`}>
                <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {rentals.map((r, idx) => (
                  <Marker key={idx} position={[r.geometry.location.lat, r.geometry.location.lng]} eventHandlers={{ click: () => setSelectedRental(r) }}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-semibold">{r.name}</p>
                        <p className="text-gray-500">{r.vicinity}</p>
                        <p className="text-yellow-600">⭐ {r.rating}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {rentals.map((r, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group" onClick={() => setSelectedRental(r)}>
                  <div className="relative overflow-hidden h-48">
                    <img src={r.photos?.[0]?.url} alt={r.name} className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${r.open_now ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {r.open_now ? "Available" : "Booked"}
                    </span>
                    <span className="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 text-gray-700">{PRICE_LABELS[r.price_level]}</span>
                    <span className="absolute bottom-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">{r.type}</span>
                  </div>
                  <div className="p-4 text-left">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">{r.name}</h3>
                    <p className="text-gray-500 text-sm mb-2 flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-gray-400" />{r.vicinity}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-yellow-500 font-medium flex items-center text-sm">
                        <Star className="h-4 w-4 mr-1 fill-yellow-400" />{r.rating}
                        <span className="text-gray-400 font-normal ml-1">({r.user_ratings_total?.toLocaleString()})</span>
                      </p>
                    </div>
                    <button onClick={(e) => handleBookOnAirbnb(e, r)} className="mt-3 w-full inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-semibold border border-pink-500 text-pink-600 hover:bg-pink-500 hover:text-white transition">
                      Book on Airbnb
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Search className="h-14 w-14 text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg font-medium">
              {searched ? `No rentals found for "${searchQuery}"` : "Type a city and click \"Find holiday rentals\" to see results."}
            </p>
            {searched && <p className="text-gray-400 text-sm mt-2">Try: Delhi, Mumbai, Bangalore, Jaipur, or Bareilly</p>}
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedRental && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4" onClick={() => setSelectedRental(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-52 overflow-hidden">
              <img src={selectedRental.photos?.[0]?.url} alt={selectedRental.name} className="w-full h-full object-cover" />
              <button onClick={() => setSelectedRental(null)} className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition"><X className="h-4 w-4" /></button>
              <span className={`absolute bottom-3 left-4 text-xs font-semibold px-2.5 py-1 rounded-full ${selectedRental.open_now ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                {selectedRental.open_now ? "Available" : "Booked"}
              </span>
              <span className="absolute bottom-3 right-4 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">{selectedRental.type}</span>
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">{selectedRental.name}</h2>
              <p className="text-gray-500 text-sm flex items-start gap-1 mb-3"><MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />{selectedRental.vicinity}</p>
              <div className="flex items-center gap-4 mb-5">
                <span className="flex items-center text-yellow-500 font-medium"><Star className="h-4 w-4 mr-1 fill-yellow-400" />{selectedRental.rating}<span className="text-gray-400 font-normal text-sm ml-1">({selectedRental.user_ratings_total?.toLocaleString()} reviews)</span></span>
                <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{PRICE_LABELS[selectedRental.price_level]}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setSelectedRental(null)} className="flex-1 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition font-medium">Close</button>
                <a href={`https://www.google.com/maps/search/?api=1&query=${selectedRental.geometry.location.lat},${selectedRental.geometry.location.lng}`} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition font-medium text-center">Navigate</a>
                <a href={buildAirbnbUrl(selectedRental)} target="_blank" rel="noopener noreferrer" className="flex-1 bg-pink-500 text-white px-4 py-2.5 rounded-xl hover:bg-pink-600 transition font-medium text-center">Airbnb</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="py-16 bg-white flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16 px-6 md:px-20">
        <div className="max-w-sm w-full text-center shadow-md hover:shadow-xl transition-shadow duration-300 p-6 rounded-2xl border-t-4 border-green-600">
          <div className="flex justify-center mb-4"><div className="bg-green-100 p-3 rounded-full"><img src="https://cdn-icons-png.flaticon.com/512/2271/2271061.png" alt="home" className="w-10 h-10" /></div></div>
          <p className="text-gray-700 font-medium text-sm md:text-base leading-relaxed">Enjoy more space and privacy in a sanitised home environment with just your family and friends.</p>
        </div>
        <div className="max-w-sm w-full text-center shadow-md hover:shadow-xl transition-shadow duration-300 p-6 rounded-2xl border-t-4 border-green-600">
          <div className="flex justify-center mb-4"><div className="bg-green-100 p-3 rounded-full"><img src="https://cdn-icons-png.flaticon.com/512/747/747310.png" alt="review" className="w-10 h-10" /></div></div>
          <p className="text-gray-700 font-medium text-sm md:text-base leading-relaxed">Read reviews from travellers who've stayed there, so you can feel confident before you book.</p>
        </div>
      </div>
    </div>
  );
};

export default VacationRentals;
