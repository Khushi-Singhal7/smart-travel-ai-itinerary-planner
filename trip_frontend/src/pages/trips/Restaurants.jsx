import React, { useEffect, useState, useMemo } from "react";
import Navbar2 from "../../components/Navbar2";
import { Search, Star, MapPin, X } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// ─── Fix Leaflet default marker icon (Vite/CRA breaks the default) ────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── Mock restaurant data (12 restaurants across 4 cities) ────────────────────
const MOCK_RESTAURANTS = [
  // Delhi
  {
    name: "Bukhara",
    vicinity: "ITC Maurya, Sardar Patel Marg, Diplomatic Enclave, New Delhi",
    rating: 4.8,
    price_level: 3,
    city: "delhi",
    geometry: { location: { lat: 28.5974, lng: 77.1706 } },
    photos: [{ url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 3421,
  },
  {
    name: "Indian Accent",
    vicinity: "The Lodhi, Lodhi Road, New Delhi",
    rating: 4.7,
    price_level: 3,
    city: "delhi",
    geometry: { location: { lat: 28.5921, lng: 77.2214 } },
    photos: [{ url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 2150,
  },
  {
    name: "Carnatic Cafe",
    vicinity: "Sector 29, Gurugram, Haryana",
    rating: 4.3,
    price_level: 1,
    city: "delhi",
    geometry: { location: { lat: 28.4695, lng: 77.0536 } },
    photos: [{ url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 987,
  },
  // Mumbai
  {
    name: "Trishna",
    vicinity: "Sai Baba Marg, Kala Ghoda, Fort, Mumbai",
    rating: 4.6,
    price_level: 2,
    city: "mumbai",
    geometry: { location: { lat: 18.9322, lng: 72.8327 } },
    photos: [{ url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 4120,
  },
  {
    name: "Bastian",
    vicinity: "New Kamal Building, Linking Road, Bandra West, Mumbai",
    rating: 4.5,
    price_level: 2,
    city: "mumbai",
    geometry: { location: { lat: 19.0562, lng: 72.8358 } },
    photos: [{ url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 5670,
  },
  {
    name: "Khyber",
    vicinity: "145, Mahatma Gandhi Road, Fort, Mumbai",
    rating: 4.4,
    price_level: 2,
    city: "mumbai",
    geometry: { location: { lat: 18.9304, lng: 72.8336 } },
    photos: [{ url: "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 3100,
  },
  // Bangalore
  {
    name: "Karavalli",
    vicinity: "Gateway Hotel, 66 Residency Road, Bangalore",
    rating: 4.7,
    price_level: 3,
    city: "bangalore",
    geometry: { location: { lat: 12.9716, lng: 77.5946 } },
    photos: [{ url: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 2890,
  },
  {
    name: "Koshy's",
    vicinity: "39, St Marks Road, Shivajinagar, Bangalore",
    rating: 4.2,
    price_level: 1,
    city: "bangalore",
    geometry: { location: { lat: 12.9699, lng: 77.6008 } },
    photos: [{ url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 6210,
  },
  {
    name: "The Permit Room",
    vicinity: "Indiranagar 100 Feet Road, Bangalore",
    rating: 4.4,
    price_level: 2,
    city: "bangalore",
    geometry: { location: { lat: 12.9784, lng: 77.6408 } },
    photos: [{ url: "https://images.unsplash.com/photo-1567521464027-f127ff144326?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 1450,
  },
  // Jaipur
  {
    name: "Suvarna Mahal",
    vicinity: "Rambagh Palace, Bhawani Singh Road, Jaipur",
    rating: 4.8,
    price_level: 3,
    city: "jaipur",
    geometry: { location: { lat: 26.8938, lng: 75.8068 } },
    photos: [{ url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1980,
  },
  {
    name: "Laxmi Misthan Bhandar",
    vicinity: "Johari Bazaar, Pink City, Jaipur",
    rating: 4.3,
    price_level: 1,
    city: "jaipur",
    geometry: { location: { lat: 26.9239, lng: 75.8267 } },
    photos: [{ url: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 8700,
  },
  {
    name: "Spice Court",
    vicinity: "Achrol House, Civil Lines, Jaipur",
    rating: 4.1,
    price_level: 2,
    city: "jaipur",
    geometry: { location: { lat: 26.9255, lng: 75.8069 } },
    photos: [{ url: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 2340,
  },
  // Bareilly
  {
    name: "Nawab's Kitchen",
    vicinity: "Civil Lines, Bareilly, Uttar Pradesh",
    rating: 4.5,
    price_level: 2,
    city: "bareilly",
    geometry: { location: { lat: 28.3670, lng: 79.4304 } },
    photos: [{ url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1520,
  },
  {
    name: "Chung Fa Chinese",
    vicinity: "Kutubkhana, Bareilly, Uttar Pradesh",
    rating: 4.2,
    price_level: 1,
    city: "bareilly",
    geometry: { location: { lat: 28.3540, lng: 79.4150 } },
    photos: [{ url: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 2340,
  },
  {
    name: "Dilli 31 Restaurant",
    vicinity: "CB Ganj, Bareilly, Uttar Pradesh",
    rating: 4.4,
    price_level: 2,
    city: "bareilly",
    geometry: { location: { lat: 28.3590, lng: 79.4220 } },
    photos: [{ url: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 980,
  },
];

const PRICE_LABELS = { 1: "Budget", 2: "Mid-range", 3: "Luxury" };

// ─── Component ────────────────────────────────────────────────────────────────
const Restaurants = () => {
  const images = [
    "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1600&q=80",
  ];

  const [current, setCurrent] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ rating: "", distance: 3000, priceLevel: "" });
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [center, setCenter] = useState({ lat: 28.6139, lng: 77.209 });
  const [searched, setSearched] = useState(false);

  // Hero slideshow
  useEffect(() => {
    const timer = setInterval(
      () => setCurrent((prev) => (prev + 1) % images.length),
      5000
    );
    return () => clearInterval(timer);
  }, [images.length]);

  // ─── Mock search: filter by city keyword ────────────────────────────────────
  const fetchRestaurants = () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(true);

    // Simulate network delay
    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();

      let fetched = MOCK_RESTAURANTS.filter((r) =>
        r.city.includes(query) ||
        r.vicinity.toLowerCase().includes(query) ||
        r.name.toLowerCase().includes(query)
      );

      // If nothing matched, return all (demo fallback)
      if (fetched.length === 0) fetched = [...MOCK_RESTAURANTS];

      // Apply filters
      if (filters.rating)
        fetched = fetched.filter((r) => r.rating >= parseFloat(filters.rating));
      if (filters.priceLevel)
        fetched = fetched.filter(
          (r) => r.price_level === parseInt(filters.priceLevel)
        );

      if (fetched[0]?.geometry?.location)
        setCenter(fetched[0].geometry.location);

      setRestaurants(fetched);
      setLoading(false);
    }, 700);
  };

  // ─── Zomato URL builder ──────────────────────────────────────────────────────
  const buildZomatoUrl = (restaurant) => {
    const query = encodeURIComponent(
      `${restaurant?.name || ""} ${restaurant?.vicinity || ""} ${searchQuery}`.trim()
    );
    return `https://www.zomato.com/search?keyword=${query}`;
  };

  const handleOrderOnZomato = (e, restaurant) => {
    e.stopPropagation();
    window.open(buildZomatoUrl(restaurant), "_blank");
  };

  // ─── Map center update when restaurants change ───────────────────────────────
  const mapCenter = useMemo(
    () => [center.lat, center.lng],
    [center.lat, center.lng]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Force Leaflet containers below navbar z-index */}
      <style>{`
        .leaflet-pane { z-index: 1 !important; }
        .leaflet-top, .leaflet-bottom { z-index: 2 !important; }
        .leaflet-control { z-index: 2 !important; }
      `}</style>
      <Navbar2 />

      {/* Spacer for fixed navbar */}
      <div className="pt-[120px]" />

      {/* ── Hero ── */}
      <div className="relative h-[80vh] w-full overflow-hidden">
        {images.map((img, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === current ? "opacity-100" : "opacity-0"
              }`}
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ))}
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-6">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Find Restaurants to Eat Food
          </h1>
          <p className="text-white/70 mb-8 text-sm">
            Try: Delhi, Mumbai, Bangalore, Jaipur, Bareilly
          </p>
          <div className="flex items-center bg-white rounded-full shadow-lg w-[90%] md:w-[60%] mx-auto p-3">
            <Search className="text-gray-500 ml-3 flex-shrink-0" />
            <input
              type="text"
              placeholder="Enter city name..."
              className="flex-1 px-4 py-2 rounded-full text-gray-700 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchRestaurants()}
            />
            <button
              onClick={fetchRestaurants}
              className="bg-green-600 text-white px-5 py-2 rounded-full hover:bg-green-700 transition"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-gray-50 py-6 px-6 md:px-16 flex flex-wrap justify-center gap-6 items-center border-b border-gray-200">
        <select
          className="px-4 py-2 rounded-md border bg-white"
          value={filters.rating}
          onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
        >
          <option value="">All Ratings</option>
          <option value="4">4⭐ and above</option>
          <option value="3">3⭐ and above</option>
        </select>
        <select
          className="px-4 py-2 rounded-md border bg-white"
          value={filters.priceLevel}
          onChange={(e) => setFilters({ ...filters, priceLevel: e.target.value })}
        >
          <option value="">All Prices</option>
          <option value="1">Budget</option>
          <option value="2">Mid-range</option>
          <option value="3">Luxury</option>
        </select>
        <select
          className="px-4 py-2 rounded-md border bg-white"
          value={filters.distance}
          onChange={(e) =>
            setFilters({ ...filters, distance: parseInt(e.target.value) })
          }
        >
          <option value="1000">1 km</option>
          <option value="3000">3 km</option>
          <option value="5000">5 km</option>
          <option value="10000">10 km</option>
        </select>
        <button
          onClick={fetchRestaurants}
          className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
        >
          Apply Filters
        </button>
      </div>

      {/* ── Results ── */}
      <div className="bg-gray-50 py-10 px-6 md:px-16">
        {loading ? (
          <p className="text-center text-lg text-gray-600 py-20">
            Searching restaurants near <strong>{searchQuery}</strong>...
          </p>
        ) : restaurants.length > 0 ? (
          <>
            <h2 className="text-2xl font-bold text-center mb-8">
              Restaurants near{" "}
              <span className="text-green-600">{searchQuery}</span>
              <span className="text-gray-500 text-base font-normal ml-2">
                ({restaurants.length} found)
              </span>
            </h2>

            {/* ── Leaflet Map (no API key needed!) ── */}
            <div className="rounded-2xl overflow-hidden shadow-md mb-10" style={{ height: 500 }}>
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ width: "100%", height: "100%" }}
                key={`${center.lat}-${center.lng}`} // re-mount on city change
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {restaurants.map((r, idx) => (
                  <Marker
                    key={idx}
                    position={[
                      r.geometry.location.lat,
                      r.geometry.location.lng,
                    ]}
                    eventHandlers={{
                      click: () => setSelectedRestaurant(r),
                    }}
                  >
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

            {/* ── Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {restaurants.map((r, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group"
                  onClick={() => setSelectedRestaurant(r)}
                >
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={r.photos?.[0]?.url}
                      alt={r.name}
                      className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Open/Closed badge */}
                    <span
                      className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${r.open_now
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                        }`}
                    >
                      {r.open_now ? "Open Now" : "Closed"}
                    </span>
                    {/* Price badge */}
                    <span className="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 text-gray-700">
                      {PRICE_LABELS[r.price_level]}
                    </span>
                  </div>

                  <div className="p-4 text-left">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      {r.name}
                    </h3>
                    <p className="text-gray-500 text-sm mb-2 flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-gray-400" />
                      {r.vicinity}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-yellow-500 font-medium flex items-center text-sm">
                        <Star className="h-4 w-4 mr-1 fill-yellow-400" />
                        {r.rating}
                        <span className="text-gray-400 font-normal ml-1">
                          ({r.user_ratings_total?.toLocaleString()})
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={(e) => handleOrderOnZomato(e, r)}
                      className="mt-3 w-full inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-semibold border border-red-500 text-red-600 hover:bg-red-500 hover:text-white transition"
                    >
                      Order on Zomato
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
              {searched
                ? `No restaurants found for "${searchQuery}"`
                : "Type a city name and search to find nearby restaurants."}
            </p>
            {searched && (
              <p className="text-gray-400 text-sm mt-2">
                Try: Delhi, Mumbai, Bangalore, Jaipur, or Bareilly
              </p>
            )}
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {selectedRestaurant && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
          onClick={() => setSelectedRestaurant(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal image */}
            <div className="relative h-52 overflow-hidden">
              <img
                src={selectedRestaurant.photos?.[0]?.url}
                alt={selectedRestaurant.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedRestaurant(null)}
                className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition"
              >
                <X className="h-4 w-4" />
              </button>
              <span
                className={`absolute bottom-3 left-4 text-xs font-semibold px-2.5 py-1 rounded-full ${selectedRestaurant.open_now
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                  }`}
              >
                {selectedRestaurant.open_now ? "Open Now" : "Closed"}
              </span>
            </div>

            {/* Modal content */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">
                {selectedRestaurant.name}
              </h2>
              <p className="text-gray-500 text-sm flex items-start gap-1 mb-3">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {selectedRestaurant.vicinity}
              </p>
              <div className="flex items-center gap-4 mb-5">
                <span className="flex items-center text-yellow-500 font-medium">
                  <Star className="h-4 w-4 mr-1 fill-yellow-400" />
                  {selectedRestaurant.rating}
                  <span className="text-gray-400 font-normal text-sm ml-1">
                    ({selectedRestaurant.user_ratings_total?.toLocaleString()} reviews)
                  </span>
                </span>
                <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                  {PRICE_LABELS[selectedRestaurant.price_level]}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedRestaurant(null)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition font-medium"
                >
                  Close
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedRestaurant.geometry.location.lat},${selectedRestaurant.geometry.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition font-medium text-center"
                >
                  Navigate
                </a>
                <a
                  href={buildZomatoUrl(selectedRestaurant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-xl hover:bg-red-700 transition font-medium text-center"
                >
                  Zomato
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Restaurants;