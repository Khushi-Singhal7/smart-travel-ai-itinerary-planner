import axiosInstance from "./axiosInstance";

export const createTrips = async (userId, payload) => {
  return axiosInstance.post(`/trips/user/${userId}`, payload);
};

export const aiGeneratedItinerary = async (payload) => {
  return axiosInstance.post("/api/itinerary/generate", payload);
};

export const getTrips = async (userId) => {
  return axiosInstance.get(`/trips/user/${userId}`);
};

export const deleteTrips = async (tripId , userId) => {
  return axiosInstance.delete(`/trips/${tripId}/user/${userId}`);
};

export const editTrips = async (tripId, userId, payload) => {
  return axiosInstance.put(`/trips/${tripId}/user/${userId}`, payload);
};


export const addItineraryItem = (tripId, payload) =>{
  axiosInstance.post(`/itinerary/trip/${tripId}`, payload);
}

export const deleteItineraryItem = (itemId, tripId) =>{
  axiosInstance.delete(`/itinerary/${itemId}/trip/${tripId}`);
}

export const getWeatherForecast = async (city) => {
  return axiosInstance.get(`/api/weather/forecast/${city}`);
};