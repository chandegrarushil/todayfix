/**
 * Category API Service
 * Wraps REST API calls for categories retrieval and Admin CRUD management.
 */

import api from "./api";

export const categoryService = {
  /**
   * Fetch all categories.
   */
  getCategories: async () => {
    const response = await api.get("/categories");
    return response.data;
  },

  /**
   * Create a new category (Admin only).
   */
  createCategory: async (data: { name: string; icon: string }) => {
    const response = await api.post("/categories", data);
    return response.data;
  },

  /**
   * Update an existing category (Admin only).
   */
  updateCategory: async (id: number, data: { name: string; icon: string }) => {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
  },

  /**
   * Delete a category (Admin only).
   */
  deleteCategory: async (id: number) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};
