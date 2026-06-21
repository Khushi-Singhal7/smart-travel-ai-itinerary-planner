import React, { useEffect, useState, useMemo } from "react";
import Navbar2 from "../../components/Navbar2";
import { Search, Star, MapPin, X, Users, Key, ArrowDown } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// ─── Fix Leaflet default marker icon ──────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── Mock hotel data (12 hotels across 4 cities) ─────────────────────────────
const MOCK_HOTELS = [
  // Delhi
  {
    name: "The Leela Palace",
    vicinity: "Chanakyapuri, Diplomatic Enclave, New Delhi",
    rating: 4.9,
    price_level: 3,
    city: "delhi",
    geometry: { location: { lat: 28.5855, lng: 77.1720 } },
    photos: [{ url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 5230,
  },
  {
    name: "ITC Maurya",
    vicinity: "Sardar Patel Marg, Diplomatic Enclave, New Delhi",
    rating: 4.7,
    price_level: 3,
    city: "delhi",
    geometry: { location: { lat: 28.5974, lng: 77.1706 } },
    photos: [{ url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 4120,
  },
  {
    name: "Zostel Delhi",
    vicinity: "Paharganj, New Delhi",
    rating: 4.1,
    price_level: 1,
    city: "delhi",
    geometry: { location: { lat: 28.6448, lng: 77.2107 } },
    photos: [{ url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1870,
  },
  // Mumbai
  {
    name: "Taj Mahal Palace",
    vicinity: "Apollo Bunder, Colaba, Mumbai",
    rating: 4.8,
    price_level: 3,
    city: "mumbai",
    geometry: { location: { lat: 18.9217, lng: 72.8332 } },
    photos: [{ url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 8900,
  },
  {
    name: "Trident Nariman Point",
    vicinity: "Nariman Point, Mumbai",
    rating: 4.6,
    price_level: 2,
    city: "mumbai",
    geometry: { location: { lat: 18.9256, lng: 72.8242 } },
    photos: [{ url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 3450,
  },
  {
    name: "Hotel Suba Palace",
    vicinity: "Apollo Bunder, Colaba, Mumbai",
    rating: 4.0,
    price_level: 1,
    city: "mumbai",
    geometry: { location: { lat: 18.9225, lng: 72.8328 } },
    photos: [{ url: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 2100,
  },
  // Bangalore
  {
    name: "The Oberoi Bangalore",
    vicinity: "39 Mahatma Gandhi Road, Bangalore",
    rating: 4.7,
    price_level: 3,
    city: "bangalore",
    geometry: { location: { lat: 12.9716, lng: 77.6199 } },
    photos: [{ url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 2980,
  },
  {
    name: "Lemon Tree Hotel",
    vicinity: "Electronics City, Bangalore",
    rating: 4.3,
    price_level: 2,
    city: "bangalore",
    geometry: { location: { lat: 12.8456, lng: 77.6603 } },
    photos: [{ url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1560,
  },
  {
    name: "Backpackers Hostel",
    vicinity: "Indiranagar, Bangalore",
    rating: 4.0,
    price_level: 1,
    city: "bangalore",
    geometry: { location: { lat: 12.9784, lng: 77.6408 } },
    photos: [{ url: "https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&q=80" }],
    open_now: false,
    user_ratings_total: 890,
  },
  // Jaipur
  {
    name: "Rambagh Palace",
    vicinity: "Bhawani Singh Road, Jaipur",
    rating: 4.9,
    price_level: 3,
    city: "jaipur",
    geometry: { location: { lat: 26.8938, lng: 75.8068 } },
    photos: [{ url: "https://images.unsplash.com/photo-1600011689032-7b3bfba12b2d?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 6100,
  },
  {
    name: "Hotel Jai Mahal Palace",
    vicinity: "Jacob Road, Civil Lines, Jaipur",
    rating: 4.5,
    price_level: 2,
    city: "jaipur",
    geometry: { location: { lat: 26.9260, lng: 75.8000 } },
    photos: [{ url: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 3200,
  },
  {
    name: "Zostel Jaipur",
    vicinity: "MI Road, Pink City, Jaipur",
    rating: 4.2,
    price_level: 1,
    city: "jaipur",
    geometry: { location: { lat: 26.9124, lng: 75.7873 } },
    photos: [{ url: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1450,
  },
  // Bareilly
  {
    name: "Hotel Aarunya Palace",
    vicinity: "Civil Lines, Bareilly, Uttar Pradesh",
    rating: 4.3,
    price_level: 2,
    city: "bareilly",
    geometry: { location: { lat: 28.3670, lng: 79.4304 } },
    photos: [{ url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 1890,
  },
  {
    name: "OYO Townhouse Bareilly",
    vicinity: "CB Ganj, Bareilly, Uttar Pradesh",
    rating: 4.0,
    price_level: 1,
    city: "bareilly",
    geometry: { location: { lat: 28.3590, lng: 79.4220 } },
    photos: [{ url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 3200,
  },
  {
    name: "The Grand Mahal",
    vicinity: "Kutubkhana, Bareilly, Uttar Pradesh",
    rating: 4.5,
    price_level: 3,
    city: "bareilly",
    geometry: { location: { lat: 28.3540, lng: 79.4150 } },
    photos: [{ url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80" }],
    open_now: true,
    user_ratings_total: 760,
  },
];

const PRICE_LABELS = { 1: "Budget", 2: "Mid-range", 3: "Luxury" };

// ─── Component ────────────────────────────────────────────────────────────────
const Hotels = () => {
  const images = [
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
  ];

  const [current, setCurrent] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ rating: "", distance: 3000, priceLevel: "" });
  const [selectedHotel, setSelectedHotel] = useState(null);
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
  const fetchHotels = () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(true);

    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();

      let fetched = MOCK_HOTELS.filter((h) =>
        h.city.includes(query) ||
        h.vicinity.toLowerCase().includes(query) ||
        h.name.toLowerCase().includes(query)
      );

      // If nothing matched, return all (demo fallback)
      if (fetched.length === 0) fetched = [...MOCK_HOTELS];

      // Apply filters
      if (filters.rating)
        fetched = fetched.filter((h) => h.rating >= parseFloat(filters.rating));
      if (filters.priceLevel)
        fetched = fetched.filter(
          (h) => h.price_level === parseInt(filters.priceLevel)
        );

      if (fetched[0]?.geometry?.location)
        setCenter(fetched[0].geometry.location);

      setHotels(fetched);
      setLoading(false);
    }, 700);
  };

  // ─── MakeMyTrip URL builder ─────────────────────────────────────────────────
  const buildBookingUrl = (hotel) => {
    const query = encodeURIComponent(
      `${hotel?.name || ""} ${hotel?.vicinity || ""} ${searchQuery}`.trim()
    );
    return `https://www.makemytrip.com/hotels/hotel-listing/?searchText=${query}`;
  };

  const handleBookOnMMT = (e, hotel) => {
    e.stopPropagation();
    window.open(buildBookingUrl(hotel), "_blank");
  };

  // ─── Map center ─────────────────────────────────────────────────────────────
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
            Find Hotels Travellers Love
          </h1>
          <p className="text-white/70 mb-8 text-sm">
            Try: Delhi, Mumbai, Bangalore, Jaipur, Bareilly
          </p>
          <div className="flex items-center bg-white rounded-full shadow-lg w-[90%] md:w-[60%] mx-auto p-3">
            <Search className="text-gray-500 ml-3 flex-shrink-0" />
            <input
              type="text"
              placeholder="Enter a city or destination..."
              className="flex-1 px-4 py-2 rounded-full text-gray-700 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchHotels()}
            />
            <button
              onClick={fetchHotels}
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
          onClick={fetchHotels}
          className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
        >
          Apply Filters
        </button>
      </div>

      {/* ── Results ── */}
      <div className="bg-gray-50 py-10 px-6 md:px-16">
        {loading ? (
          <p className="text-center text-lg text-gray-600 py-20">
            Searching hotels near <strong>{searchQuery}</strong>...
          </p>
        ) : hotels.length > 0 ? (
          <>
            <h2 className="text-2xl font-bold text-center mb-8">
              Hotels near{" "}
              <span className="text-green-600">{searchQuery}</span>
              <span className="text-gray-500 text-base font-normal ml-2">
                ({hotels.length} found)
              </span>
            </h2>

            {/* ── Leaflet Map ── */}
            <div className="rounded-2xl overflow-hidden shadow-md mb-10" style={{ height: 500 }}>
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ width: "100%", height: "100%" }}
                key={`${center.lat}-${center.lng}`}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {hotels.map((h, idx) => (
                  <Marker
                    key={idx}
                    position={[
                      h.geometry.location.lat,
                      h.geometry.location.lng,
                    ]}
                    eventHandlers={{
                      click: () => setSelectedHotel(h),
                    }}
                  >
                    <Popup>
                      <div className="text-sm">
                        <p className="font-semibold">{h.name}</p>
                        <p className="text-gray-500">{h.vicinity}</p>
                        <p className="text-yellow-600">⭐ {h.rating}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {/* ── Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {hotels.map((h, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group"
                  onClick={() => setSelectedHotel(h)}
                >
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={h.photos?.[0]?.url}
                      alt={h.name}
                      className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Open/Closed badge */}
                    <span
                      className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${h.open_now
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                        }`}
                    >
                      {h.open_now ? "Available" : "Fully Booked"}
                    </span>
                    {/* Price badge */}
                    <span className="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 text-gray-700">
                      {PRICE_LABELS[h.price_level]}
                    </span>
                  </div>

                  <div className="p-4 text-left">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      {h.name}
                    </h3>
                    <p className="text-gray-500 text-sm mb-2 flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-gray-400" />
                      {h.vicinity}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-yellow-500 font-medium flex items-center text-sm">
                        <Star className="h-4 w-4 mr-1 fill-yellow-400" />
                        {h.rating}
                        <span className="text-gray-400 font-normal ml-1">
                          ({h.user_ratings_total?.toLocaleString()})
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={(e) => handleBookOnMMT(e, h)}
                      className="mt-3 w-full inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-semibold border border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white transition"
                    >
                      Book on MakeMyTrip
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
                ? `No hotels found for "${searchQuery}"`
                : "Type a city name and search to find nearby hotels."}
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
      {selectedHotel && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
          onClick={() => setSelectedHotel(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal image */}
            <div className="relative h-52 overflow-hidden">
              <img
                src={selectedHotel.photos?.[0]?.url}
                alt={selectedHotel.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedHotel(null)}
                className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition"
              >
                <X className="h-4 w-4" />
              </button>
              <span
                className={`absolute bottom-3 left-4 text-xs font-semibold px-2.5 py-1 rounded-full ${selectedHotel.open_now
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                  }`}
              >
                {selectedHotel.open_now ? "Available" : "Fully Booked"}
              </span>
            </div>

            {/* Modal content */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">
                {selectedHotel.name}
              </h2>
              <p className="text-gray-500 text-sm flex items-start gap-1 mb-3">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {selectedHotel.vicinity}
              </p>
              <div className="flex items-center gap-4 mb-5">
                <span className="flex items-center text-yellow-500 font-medium">
                  <Star className="h-4 w-4 mr-1 fill-yellow-400" />
                  {selectedHotel.rating}
                  <span className="text-gray-400 font-normal text-sm ml-1">
                    ({selectedHotel.user_ratings_total?.toLocaleString()} reviews)
                  </span>
                </span>
                <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                  {PRICE_LABELS[selectedHotel.price_level]}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedHotel(null)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition font-medium"
                >
                  Close
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedHotel.geometry.location.lat},${selectedHotel.geometry.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition font-medium text-center"
                >
                  Navigate
                </a>
                <a
                  href={buildBookingUrl(selectedHotel)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-orange-500 text-white px-4 py-2.5 rounded-xl hover:bg-orange-600 transition font-medium text-center"
                >
                  MakeMyTrip
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Info Section ── */}
      <div className="bg-white py-16 px-6 md:px-16 text-center grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="flex flex-col items-center space-y-3">
          <Users size={40} className="text-green-600" />
          <h2 className="text-lg font-semibold">Backed by travellers</h2>
          <p className="text-gray-600 max-w-xs">
            Book confidently thanks to reviews from travellers who have been there.
          </p>
        </div>
        <div className="flex flex-col items-center space-y-3">
          <Key size={40} className="text-green-600" />
          <h2 className="text-lg font-semibold">Stays for every style</h2>
          <p className="text-gray-600 max-w-xs">
            Choose from more than two million hotels with filters to find your perfect fit.
          </p>
        </div>
        <div className="flex flex-col items-center space-y-3">
          <ArrowDown size={40} className="text-green-600" />
          <h2 className="text-lg font-semibold">Best rates around</h2>
          <p className="text-gray-600 max-w-xs">
            Compare prices from 200+ booking sites to book with the best deal.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Hotels;
