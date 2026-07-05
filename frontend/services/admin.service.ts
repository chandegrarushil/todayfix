/**
 * Admin API Service
 * Wraps REST API calls for dashboard metrics, user lists, status edits, and deletes.
 */

import api from "./api";

export const adminService = {
  /**
   * Fetch counts and recent items for the Admin Dashboard.
   */
  getDashboardStats: async () => {
    const response = await api.get("/admin/dashboard-stats");
    return response.data;
  },

  /**
   * Fetch all registered user accounts.
   */
  getUsers: async () => {
    const response = await api.get("/admin/users");
    return response.data;
  },

  /**
   * Toggle a user account active status (ACTIVE / INACTIVE).
   */
  changeUserStatus: async (id: number, status: "ACTIVE" | "INACTIVE") => {
    const response = await api.put(`/admin/users/${id}/status`, { status });
    return response.data;
  },

  /**
   * Delete a user account.
   */
  deleteUser: async (id: number) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },
};
