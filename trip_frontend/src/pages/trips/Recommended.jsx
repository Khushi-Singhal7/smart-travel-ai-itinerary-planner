import React, { useState, useEffect, useRef, useCallback } from "react";

const API = "http://127.0.0.1:5000";

const categories = [
  { label: "Mountains", value: "nature",     icon: "🏔️" },
  { label: "Forest",    value: "forest",     icon: "🌲" },
  { label: "Camping",   value: "camping",    icon: "⛺" },
  { label: "Adventure", value: "adventure",  icon: "🧗" },
  { label: "Beach",     value: "beach",      icon: "🏖️" },
  { label: "Historical",value: "historical", icon: "🏛️" },
  { label: "Religious", value: "religious",  icon: "🙏" },
  { label: "City",      value: "city",       icon: "🌆" },
];

const typeColors = {
  nature:    { bg: "rgba(16,185,129,0.15)",  text: "#34d399", border: "rgba(52,211,153,0.3)"  },
  forest:    { bg: "rgba(5,150,105,0.15)",   text: "#6ee7b7", border: "rgba(110,231,183,0.3)" },
  camping:   { bg: "rgba(245,158,11,0.15)",  text: "#fcd34d", border: "rgba(252,211,77,0.3)"  },
  adventure: { bg: "rgba(239,68,68,0.15)",   text: "#fca5a5", border: "rgba(252,165,165,0.3)" },
  beach:     { bg: "rgba(59,130,246,0.15)",  text: "#93c5fd", border: "rgba(147,197,253,0.3)" },
  historical:{ bg: "rgba(168,85,247,0.15)",  text: "#d8b4fe", border: "rgba(216,180,254,0.3)" },
  religious: { bg: "rgba(251,191,36,0.15)",  text: "#fde68a", border: "rgba(253,230,138,0.3)" },
  city:      { bg: "rgba(99,102,241,0.15)",  text: "#a5b4fc", border: "rgba(165,180,252,0.3)" },
};

const getTypeColor = (type) =>
  typeColors[type?.toLowerCase()] ||
  { bg: "rgba(148,163,184,0.15)", text: "#94a3b8", border: "rgba(148,163,184,0.3)" };

/* ─── URL builder — mirrors Flask routes exactly ─────────────────────────── */
// /recommend        → requires country (non-empty)
// /recommend-india  → requires state  (non-empty)
function buildUrl(country, state, category) {
  const isIndia = country?.toLowerCase() === "india";

  if (isIndia) {
    if (!state) return null;                          // state is required
    const p = new URLSearchParams({ state });
    if (category) p.set("category", category);
    return `${API}/recommend-india?${p}`;
  }

  if (!country) return null;                          // country is required
  const p = new URLSearchParams({ country });
  if (category) p.set("category", category);
  return `${API}/recommend?${p}`;
}

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function Recommended() {
  const [places,          setPlaces]          = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState("");
  const [activeCategory,  setActiveCategory]  = useState("");

  const [countries,       setCountries]       = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");

  const [states,          setStates]          = useState([]);
  const [selectedState,   setSelectedState]   = useState("");
  const [statesLoading,   setStatesLoading]   = useState(false);

  const abortRef = useRef(null);
  const isIndia  = selectedCountry?.toLowerCase() === "india";

  /* Fetch countries on mount */
  useEffect(() => {
    fetch(`${API}/countries`)
      .then((r) => r.json())
      .then((d) => setCountries(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  /* Fetch India states when India is selected */
  useEffect(() => {
    if (!isIndia) { setStates([]); setSelectedState(""); return; }
    setStatesLoading(true);
    fetch(`${API}/states`)
      .then((r) => r.json())
      .then((d) => setStates(Array.isArray(d) ? d : []))
      .catch(() => setStates([]))
      .finally(() => setStatesLoading(false));
  }, [isIndia]);

  /* Core fetch with abort on re-fire */
  const fetchPlaces = useCallback(async (country, state, category) => {
    const url = buildUrl(country, state, category);
    if (!url) { setPlaces([]); setError(""); return; }

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError("");
    setPlaces([]);

    try {
      const res = await fetch(url, { signal: abortRef.current.signal });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Server error ${res.status}`);
      }
      const data = await res.json();
      setPlaces(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== "AbortError")
        setError(err.message || "Could not reach Flask server.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* Handlers */
  const handleCountryChange = (e) => {
    const next = e.target.value;
    setSelectedCountry(next);
    setSelectedState("");
    setPlaces([]);
    setError("");
    if (next.toLowerCase() !== "india") fetchPlaces(next, "", activeCategory);
  };

  const handleStateChange = (e) => {
    const next = e.target.value;
    setSelectedState(next);
    fetchPlaces(selectedCountry, next, activeCategory);
  };

  const handleCategoryClick = (value) => {
    const next = activeCategory === value ? "" : value;
    setActiveCategory(next);
    fetchPlaces(selectedCountry, selectedState, next);
  };

  /* Derived */
  const activeCatData  = categories.find((c) => c.value === activeCategory);
  const displayCountry = countries.find((c) => c.toLowerCase() === selectedCountry) || selectedCountry;
  const readyToFetch   = isIndia ? !!selectedState : !!selectedCountry;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=Outfit:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .explore-root {
          font-family: 'Outfit', sans-serif; min-height: 100vh;
          background: #f0faf6; color: #1a3a2e; position: relative; overflow-x: hidden;
        }
        .bg-mesh {
          position: fixed; inset: 0; z-index: 0;
          background:
            radial-gradient(ellipse 80% 60% at 10% 10%, rgba(52,211,153,0.18) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 90% 90%, rgba(16,185,129,0.12) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 60% 30%, rgba(167,243,208,0.25) 0%, transparent 55%),
            #f0faf6;
        }
        .bg-grain {
          position: fixed; inset: 0; z-index: 1; opacity: 0.4;
          background-image: radial-gradient(circle, rgba(52,211,153,0.08) 1px, transparent 1px);
          background-size: 28px 28px; pointer-events: none;
        }
        .top-accent {
          position: fixed; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #34d399, #10b981, #059669, #34d399);
          background-size: 200%; animation: gradientSlide 4s linear infinite; z-index: 100;
        }
        @keyframes gradientSlide { 100% { background-position: 200% 0%; } }

        .content { position: relative; z-index: 2; max-width: 1100px; margin: 0 auto; padding: 72px 24px 100px; }

        .hero {
          text-align: center; margin-bottom: 56px;
          opacity: 0; transform: translateY(28px);
          animation: fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.1s forwards;
        }
        .hero-eyebrow {
          display: inline-block; font-size: 11px; font-weight: 600;
          letter-spacing: 0.22em; text-transform: uppercase; color: #059669;
          background: rgba(5,150,105,0.08); border: 1px solid rgba(5,150,105,0.2);
          padding: 6px 18px; border-radius: 999px; margin-bottom: 22px;
        }
        .hero-title {
          font-family: 'Cormorant Garamond', serif; font-size: clamp(44px, 8vw, 90px);
          font-weight: 300; line-height: 1.0; letter-spacing: -0.02em; color: #134e35;
        }
        .hero-title em { font-style: italic; color: #10b981; position: relative; }
        .hero-title em::after {
          content: ''; position: absolute; bottom: 4px; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #34d399, #10b981); border-radius: 2px;
          transform: scaleX(0); animation: lineGrow 0.8s ease 1s forwards; transform-origin: left;
        }
        @keyframes lineGrow { to { transform: scaleX(1); } }
        .hero-sub { font-size: 15px; color: #6b9e85; font-weight: 300; margin-top: 18px; letter-spacing: 0.03em; }

        .divider { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 0 auto 48px; }
        .divider-line { width: 60px; height: 1px; background: linear-gradient(to right, transparent, #34d399); }
        .divider-line.right { background: linear-gradient(to left, transparent, #34d399); }
        .divider-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px rgba(16,185,129,0.5); }

        .controls {
          display: flex; flex-direction: column; align-items: center; gap: 20px; margin-bottom: 52px;
          opacity: 0; transform: translateY(20px);
          animation: fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.3s forwards;
        }
        .selects-row { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }

        .select-wrap { position: relative; display: inline-flex; align-items: center; }
        .select-field {
          appearance: none; background: rgba(255,255,255,0.7);
          border: 1.5px solid rgba(16,185,129,0.25); border-radius: 14px;
          padding: 13px 48px 13px 20px; font-family: 'Outfit', sans-serif;
          font-size: 14px; color: #1a3a2e; cursor: pointer; outline: none;
          backdrop-filter: blur(12px); transition: all 0.2s; min-width: 220px;
          box-shadow: 0 2px 12px rgba(16,185,129,0.08);
        }
        .select-field:focus, .select-field:hover {
          border-color: rgba(16,185,129,0.6); background: rgba(255,255,255,0.9);
          box-shadow: 0 4px 20px rgba(16,185,129,0.15);
        }
        .select-field:disabled { opacity: 0.5; cursor: not-allowed; }
        .select-field option { background: #f0faf6; color: #1a3a2e; }
        .select-arrow { position: absolute; right: 14px; pointer-events: none; color: #10b981; font-size: 12px; }

        .india-hint {
          font-size: 12px; color: #6b9e85; background: rgba(16,185,129,0.06);
          border: 1px solid rgba(16,185,129,0.15); padding: 6px 16px; border-radius: 8px;
          opacity: 0; animation: fadeUp 0.4s ease forwards;
        }

        .cat-grid { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 700px; }
        .cat-btn {
          display: flex; align-items: center; gap: 7px; padding: 10px 20px;
          border-radius: 12px; border: 1.5px solid rgba(16,185,129,0.15);
          background: rgba(255,255,255,0.6); font-family: 'Outfit', sans-serif;
          font-size: 13px; font-weight: 500; color: #3d7a5e; cursor: pointer;
          transition: all 0.22s cubic-bezier(0.34,1.56,0.64,1);
          backdrop-filter: blur(8px); box-shadow: 0 1px 6px rgba(16,185,129,0.06);
        }
        .cat-btn:hover {
          background: rgba(52,211,153,0.12); border-color: rgba(16,185,129,0.4);
          color: #065f46; transform: translateY(-2px); box-shadow: 0 4px 16px rgba(16,185,129,0.15);
        }
        .cat-btn.active {
          background: linear-gradient(135deg, #10b981, #059669); border-color: #059669;
          color: #fff; box-shadow: 0 6px 24px rgba(16,185,129,0.35); transform: translateY(-3px);
        }

        .status-bar {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 28px; padding: 12px 20px; background: rgba(255,255,255,0.6);
          border: 1px solid rgba(16,185,129,0.15); border-radius: 14px; backdrop-filter: blur(8px);
        }
        .status-label { font-size: 13px; color: #3d7a5e; font-weight: 500; }
        .result-count {
          font-size: 12px; color: #059669; background: rgba(5,150,105,0.1);
          border: 1px solid rgba(5,150,105,0.2); padding: 4px 14px; border-radius: 999px; font-weight: 600;
        }
        .error-bar {
          display: flex; align-items: center; gap: 10px; margin-bottom: 28px;
          padding: 14px 20px; background: rgba(239,68,68,0.06);
          border: 1px solid rgba(239,68,68,0.2); border-radius: 14px; font-size: 13px; color: #b91c1c;
        }

        .loader-grid, .cards-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 20px;
        }
        .skeleton {
          background: rgba(255,255,255,0.5); border: 1px solid rgba(16,185,129,0.1);
          border-radius: 20px; height: 200px; overflow: hidden; position: relative;
        }
        .skeleton::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(52,211,153,0.15) 50%, transparent 100%);
          animation: shimmer 1.5s ease-in-out infinite;
        }
        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }

        .place-card {
          background: rgba(255,255,255,0.75); border: 1.5px solid rgba(16,185,129,0.12);
          border-radius: 22px; padding: 28px; cursor: default;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s, border-color 0.3s;
          position: relative; overflow: hidden; backdrop-filter: blur(12px);
          opacity: 0; transform: translateY(20px);
          animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) forwards;
          box-shadow: 0 2px 16px rgba(16,185,129,0.06);
        }
        .place-card:hover {
          transform: translateY(-7px) scale(1.01); border-color: rgba(16,185,129,0.4);
          box-shadow: 0 20px 50px rgba(16,185,129,0.15), 0 4px 20px rgba(0,0,0,0.06);
        }
        .place-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #34d399, #10b981, #059669); opacity: 0; transition: opacity 0.3s;
        }
        .place-card:hover::before { opacity: 1; }
        .place-card::after {
          content: ''; position: absolute; bottom: 0; right: 0; width: 80px; height: 80px;
          background: radial-gradient(circle at bottom right, rgba(52,211,153,0.08), transparent 70%);
          border-radius: 0 0 22px 0; pointer-events: none;
        }
        .card-number {
          position: absolute; top: 18px; right: 22px;
          font-family: 'Cormorant Garamond', serif; font-size: 42px; font-weight: 300;
          color: rgba(16,185,129,0.08); line-height: 1; user-select: none; transition: color 0.3s;
        }
        .place-card:hover .card-number { color: rgba(16,185,129,0.15); }
        .card-type-badge {
          display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 8px;
          font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
          margin-bottom: 14px; border-width: 1px; border-style: solid;
        }
        .card-name {
          font-family: 'Cormorant Garamond', serif; font-size: 24px; font-weight: 600;
          color: #0d3326; line-height: 1.2; margin-bottom: 10px; letter-spacing: -0.01em;
        }
        .card-location {
          display: flex; align-items: center; gap: 6px;
          font-size: 12.5px; color: #6b9e85; margin-bottom: 14px; font-weight: 400;
        }
        .location-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: linear-gradient(135deg, #34d399, #10b981); flex-shrink: 0;
          box-shadow: 0 0 4px rgba(52,211,153,0.5);
        }
        .card-sep { width: 32px; height: 1.5px; background: linear-gradient(to right, #34d399, transparent); margin: 14px 0; }
        .card-desc { font-size: 13px; color: #5a8a70; line-height: 1.65; font-weight: 300; }

        .empty-state, .initial-state {
          text-align: center; padding: 80px 20px;
          opacity: 0; animation: fadeUp 0.6s ease 0.2s forwards;
        }
        .empty-icon, .initial-compass { font-size: 56px; display: block; margin-bottom: 20px; }
        .initial-compass { animation: spin-slow 10s linear infinite; }
        @keyframes spin-slow { to { transform: rotate(360deg); } }
        .empty-title, .initial-text {
          font-family: 'Cormorant Garamond', serif; font-size: 26px;
          font-weight: 400; color: #6b9e85; font-style: italic;
        }
        .empty-sub { font-size: 14px; color: #a8c9b8; margin-top: 8px; }

        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(16,185,129,0.3); border-radius: 3px; }
        @media (max-width: 600px) {
          .content { padding: 50px 16px 80px; }
          .selects-row { flex-direction: column; align-items: center; }
          .cards-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="explore-root">
        <div className="top-accent" />
        <div className="bg-mesh" />
        <div className="bg-grain" />

        <div className="content">

          {/* Hero */}
          <div className="hero">
            <span className="hero-eyebrow">✦ Travel Discovery</span>
            <h1 className="hero-title">Explore the<br /><em>World</em></h1>
            <p className="hero-sub">Discover hidden gems, iconic destinations & unforgettable experiences</p>
          </div>

          <div className="divider">
            <div className="divider-line" />
            <div className="divider-dot" />
            <div className="divider-line right" />
          </div>

          {/* Controls */}
          <div className="controls">

            <div className="selects-row">
              {/* Country dropdown */}
              <div className="select-wrap">
                <select value={selectedCountry} onChange={handleCountryChange} className="select-field">
                  <option value="">🌐 Select a Country</option>
                  {countries.map((c, i) => (
                    <option key={i} value={c.toLowerCase()}>{c}</option>
                  ))}
                </select>
                <span className="select-arrow">▾</span>
              </div>

              {/* State dropdown — India only */}
              {isIndia && (
                <div className="select-wrap">
                  <select
                    value={selectedState}
                    onChange={handleStateChange}
                    className="select-field"
                    disabled={statesLoading}
                  >
                    <option value="">{statesLoading ? "Loading states…" : "🗺️ Select a State"}</option>
                    {states.map((s, i) => (
                      <option key={i} value={s}>{s}</option>
                    ))}
                  </select>
                  <span className="select-arrow">▾</span>
                </div>
              )}
            </div>

            {/* Nudge when India selected but no state yet */}
            {isIndia && !selectedState && (
              <p className="india-hint">📍 Select a state to explore places within India</p>
            )}

            {/* Category pills */}
            <div className="cat-grid">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => handleCategoryClick(cat.value)}
                  className={`cat-btn${activeCategory === cat.value ? " active" : ""}`}
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status bar */}
          {readyToFetch && !error && (
            <div className="status-bar">
              <span className="status-label">
                {activeCatData ? `${activeCatData.icon} ${activeCatData.label}` : "✦ All Categories"}
                {isIndia && selectedState
                  ? ` · ${selectedState}, India`
                  : displayCountry ? ` · ${displayCountry}` : ""}
              </span>
              {!loading && places.length > 0 && (
                <span className="result-count">{places.length} places found</span>
              )}
            </div>
          )}

          {/* Error */}
          {error && <div className="error-bar"><span>⚠️</span> {error}</div>}

          {/* Loading skeletons */}
          {loading && (
            <div className="loader-grid">
              {[1,2,3,4,5,6].map((i) => <div key={i} className="skeleton" />)}
            </div>
          )}

          {/* Empty result */}
          {!loading && !error && places.length === 0 && readyToFetch && (
            <div className="empty-state">
              <span className="empty-icon">🗺️</span>
              <p className="empty-title">No places found here</p>
              <p className="empty-sub">Try a different {isIndia ? "state" : "country"} or category</p>
            </div>
          )}

          {/* Initial / awaiting selection */}
          {!loading && !error && places.length === 0 && !readyToFetch && (
            <div className="initial-state">
              <span className="initial-compass">🧭</span>
              <p className="initial-text">
                {isIndia
                  ? "Now pick a state to start exploring India"
                  : "Choose a country to begin your journey"}
              </p>
            </div>
          )}

          {/* Place cards */}
          {!loading && places.length > 0 && (
            <div className="cards-grid">
              {places.map((place, idx) => {
                const tc   = getTypeColor(place.type);
                const icon = categories.find((c) => c.value === place.type?.toLowerCase())?.icon || "📍";
                return (
                  <div
                    key={idx}
                    className="place-card"
                    style={{ animationDelay: `${Math.min(idx, 8) * 0.07}s` }}
                  >
                    <span className="card-number">{String(idx + 1).padStart(2, "0")}</span>

                    <div className="card-type-badge"
                      style={{ background: tc.bg, color: tc.text, borderColor: tc.border }}>
                      {icon} {place.type}
                    </div>

                    <h4 className="card-name">{place.name}</h4>

                    <div className="card-location">
                      <span className="location-dot" />
                      {place.location}
                      {place.country && !isIndia && (
                        <span style={{ marginLeft: 4, opacity: 0.7 }}>· {place.country}</span>
                      )}
                    </div>

                    <div className="card-sep" />
                    <p className="card-desc">{place.description}</p>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </>
  );
}