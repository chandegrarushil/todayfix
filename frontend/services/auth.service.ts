/**
 * Authentication API Service
 * Wraps all user login, signup, and profile REST API calls.
 */

import api from "./api";

export const authService = {
  /**
   * Registers a new user account.
   */
  register: async (userData: any) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  /**
   * Log in user using email and password.
   */
  login: async (credentials: any) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  /**
   * Log out of the current session.
   */
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  /**
   * Fetch current user profile details and listings.
   */
  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  /**
   * Update current user profile details.
   */
  updateProfile: async (updateData: any, options?: any) => {
    const response = await api.put("/auth/profile", updateData, options);
    return response.data;
  },
};
