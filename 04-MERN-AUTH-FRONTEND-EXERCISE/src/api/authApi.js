
import axiosClient from "./axios";

// Register a new user
export const registerUser = (userData) => {
  return axiosClient.post("/auth/register", userData);
};

// Login
export const loginUser = (userData) => {
  return axiosClient.post("/auth/login", userData);
};

// Get logged-in user's profile
export const getProfile = (config = {}) => {
  return axiosClient.get("/auth/me", config);
};

// Logout
export const logoutUser = () => {
  return axiosClient.post("/auth/logout");
};
