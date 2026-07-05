/**
 * City API Service
 * Wraps REST API calls for cities retrieval and Admin CRUD management.
 */

import api from "./api";

export const cityService = {
  /**
   * Fetch all cities.
   */
  getCities: async () => {
    const response = await api.get("/cities");
    return response.data;
  },

  /**
   * Create a new city (Admin only).
   */
  createCity: async (data: { name: string }) => {
    const response = await api.post("/cities", data);
    return response.data;
  },

  /**
   * Update a city (Admin only).
   */
  updateCity: async (id: number, data: { name: string }) => {
    const response = await api.put(`/cities/${id}`, data);
    return response.data;
  },

  /**
   * Delete a city (Admin only).
   */
  deleteCity: async (id: number) => {
    const response = await api.delete(`/cities/${id}`);
    return response.data;
  },
};
