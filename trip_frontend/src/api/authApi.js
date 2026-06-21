import axiosInstance from "./axiosInstance";

export const signup = async (data) => {
  return axiosInstance.post("/auth/signup", data);
};

// otp verify
export const verifyOtp = async (email,otp) => {
  return axiosInstance.post(`/auth/verifyOtp?email=${email}&otp=${otp}`);
};

// login
export const logins = async (data) => {
  return axiosInstance.post("/auth/login", data);
};

export const loginUsingGoogle = () => {
  window.location.href = `${import.meta.env.VITE_API_BASE_URL}/oauth2/authorization/google`;
};

export const sendResetOtp = async (email,otp) => {
  return axiosInstance.post(`/auth/send-Otp?email=${email}`);
};

export const verifyResetOtp = async (email,otp) => {
  return axiosInstance.post(`/auth/verify-Otp?email=${email}&otp=${otp}`);
};

export const resetPasswordGet = async (token) => {
  return axiosInstance.get(`/auth/reset-password-page?token=${token}`);
};

export const resetPasswordPost = async (token,newPassword) => {
  return axiosInstance.post(`/auth/reset-password?token=${token}&newPassword=${newPassword}`);
};

