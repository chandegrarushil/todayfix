/**
 * Enquiry API Service
 * Wraps REST API calls for sending and managing customer enquiries.
 */

import api from "./api";

export const enquiryService = {
  /**
   * Submit a new enquiry to a business listing.
   */
  createEnquiry: async (enquiryData: {
    name: string;
    email: string;
    phone: string;
    message: string;
    businessId: number;
  }) => {
    const response = await api.post("/enquiries", enquiryData);
    return response.data;
  },

  /**
   * Fetch all enquiries (Admin gets all, business owner gets theirs).
   */
  getEnquiries: async () => {
    const response = await api.get("/enquiries");
    return response.data;
  },

  /**
   * Delete an enquiry.
   */
  deleteEnquiry: async (id: number) => {
    const response = await api.delete(`/enquiries/${id}`);
    return response.data;
  },
};
