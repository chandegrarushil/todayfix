/**
 * Area API Service
 * Wraps REST API calls for areas retrieval and Admin CRUD management.
 */

import api from "./api";

export const areaService = {
  /**
   * Fetch all areas, optionally filtered by a specific city.
   */
  getAreas: async (cityId?: number) => {
    const params = cityId ? { cityId } : {};
    const response = await api.get("/areas", { params });
    return response.data;
  },

  /**
   * Create a new area (Admin only).
   */
  createArea: async (data: { name: string; cityId: number }) => {
    const response = await api.post("/areas", data);
    return response.data;
  },

  /**
   * Update an area (Admin only).
   */
  updateArea: async (id: number, data: { name: string; cityId: number }) => {
    const response = await api.put(`/areas/${id}`, data);
    return response.data;
  },

  /**
   * Delete an area (Admin only).
   */
  deleteArea: async (id: number) => {
    const response = await api.delete(`/areas/${id}`);
    return response.data;
  },
};
