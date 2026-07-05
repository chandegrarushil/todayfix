/**
 * Axios API Configuration
 * Creates a configured Axios client that automatically attaches the
 * JWT token from localStorage to all outgoing requests.
 */

import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Automatically inject the JWT token into the headers
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("todayfix_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Optional error handling, e.g. handling 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        // Token might be invalid or expired. Clear session.
        localStorage.removeItem("todayfix_token");
        localStorage.removeItem("todayfix_user");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
