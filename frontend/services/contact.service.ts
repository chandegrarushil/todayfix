/**
 * Contact API Service
 * Wraps REST API calls for sending and managing visitor support tickets.
 */

import api from "./api";

export const contactService = {
  /**
   * Submit a new contact lead (public).
   */
  submitContactForm: async (data: {
    fullName: string;
    email: string;
    phoneNumber: string;
    subject: string;
    message: string;
  }) => {
    const response = await api.post("/contact", data);
    return response.data;
  },

  /**
   * Fetch all contact leads (Admin only, supports search and status filtering).
   */
  getLeads: async (params?: { status?: string; search?: string }) => {
    const response = await api.get("/contact", { params });
    return response.data;
  },

  /**
   * Update a lead's status (Admin only).
   */
  updateLeadStatus: async (id: number, status: "New" | "In Progress" | "Resolved") => {
    const response = await api.put(`/contact/${id}/status`, { status });
    return response.data;
  },

  /**
   * Delete a lead entry (Admin only).
   */
  deleteLead: async (id: number) => {
    const response = await api.delete(`/contact/${id}`);
    return response.data;
  },
};
