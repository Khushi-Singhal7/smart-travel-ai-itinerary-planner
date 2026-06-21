import React, { useEffect, useState } from "react";
import { GoogleMap, Marker, DirectionsRenderer, useJsApiLoader } from "@react-google-maps/api";
import * as Geocode from "react-geocode";

// ✅ Set your Google Maps API key (from .env)
Geocode.setKey(import.meta.env.VITE_APP_GOOGLE_MAPS_API_KEY);

const MapWithRoute = ({ origin, destinationAddress }) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_APP_GOOGLE_MAPS_API_KEY,
  });

  const [destination, setDestination] = useState(null);
  const [directions, setDirections] = useState(null);

  // ✅ Convert destination address → lat/lng
  useEffect(() => {
    if (destinationAddress) {
      const cleanAddress = destinationAddress.replace(/[^\w\s,]/g, ""); // remove emojis/symbols
      Geocode.fromAddress(cleanAddress).then(
        (res) => {
          const loc = res.results[0].geometry.location;
          setDestination({ lat: loc.lat, lng: loc.lng });
        },
        (err) => console.error("Geocode error:", err)
      );
    }
  }, [destinationAddress]);

  // ✅ Compute directions with fallback logic
  useEffect(() => {
    if (origin && destination) {
      const directionsService = new window.google.maps.DirectionsService();

      const requestRoute = (mode) =>
        new Promise((resolve) => {
          directionsService.route(
            { origin, destination, travelMode: mode },
            (result, status) => resolve({ result, status })
          );
        });

      const tryRoutes = async () => {
        let response = await requestRoute(window.google.maps.TravelMode.DRIVING);

        if (response.status !== "OK") {
          console.warn("Driving route not found, trying walking...");
          response = await requestRoute(window.google.maps.TravelMode.WALKING);
        }

        if (response.status !== "OK") {
          console.warn("Walking route not found, trying transit...");
          response = await requestRoute(window.google.maps.TravelMode.TRANSIT);
        }

        if (response.status === "OK" && response.result) {
          setDirections(response.result);
        } else {
          console.error("❌ No route found after all attempts:", response);
        }
      };

      tryRoutes();
    }
  }, [origin, destination]);

  if (!isLoaded || !destination) return <p>Loading map...</p>;

  return (
    <div className="w-full">
      <GoogleMap
        center={destination}
        zoom={7}
        mapContainerStyle={{
          width: "100%",
          height: "250px",
          borderRadius: "14px",
        }}
      >
        <Marker position={origin} />
        <Marker position={destination} />
        {directions && <DirectionsRenderer directions={directions} />}
      </GoogleMap>

      {/* ✅ Google Maps external navigation */}
      <div className="flex justify-center mt-2">
        <a
          href={`https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=driving`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
        >
          Start Navigation 🚗
        </a>
      </div>
    </div>
  );
};

export default MapWithRoute;
