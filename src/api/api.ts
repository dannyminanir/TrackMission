// api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api/auth",
});

// Attach JWT to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // will be set after login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
