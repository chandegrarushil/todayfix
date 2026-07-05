/**
 * Business API Service
 * Wraps REST API calls for searching, editing, adding, and approving listings.
 */

import api from "./api";

export const businessService = {
  /**
   * Search and filter businesses.
   * @param filters Object containing categoryId, cityId, areaId, keyword, and status
   */
  getBusinesses: async (filters: {
    categoryId?: number;
    cityId?: number;
    areaId?: number;
    keyword?: string;
    status?: string;
  }) => {
    const response = await api.get("/businesses", { params: filters });
    return response.data;
  },

  /**
   * Get details for a single business.
   */
  getBusinessById: async (id: number) => {
    const response = await api.get(`/businesses/${id}`);
    return response.data;
  },

  /**
   * Register a new business listing (uses FormData for image uploads).
   */
  createBusiness: async (formData: FormData) => {
    const response = await api.post("/businesses", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Update an existing business listing (uses FormData).
   */
  updateBusiness: async (id: number, formData: FormData) => {
    const response = await api.put(`/businesses/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Delete a business listing.
   */
  deleteBusiness: async (id: number) => {
    const response = await api.delete(`/businesses/${id}`);
    return response.data;
  },

  /**
   * Approve or reject a business listing (Admin only).
   */
  approveBusiness: async (id: number, status: "APPROVED" | "REJECTED" | "PENDING") => {
    const response = await api.put(`/businesses/${id}/approve`, { status });
    return response.data;
  },
};
