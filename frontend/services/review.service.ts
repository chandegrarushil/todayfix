/**
 * Review API Service
 * Wraps REST API calls for posting ratings and viewing reviews.
 */

import api from "./api";

export const reviewService = {
  /**
   * Post a star rating and comment review on a business.
   */
  createReview: async (reviewData: {
    rating: number;
    comment: string;
    businessId: number;
  }) => {
    const response = await api.post("/reviews", reviewData);
    return response.data;
  },

  /**
   * Fetch reviews, optionally filtered by a specific business.
   */
  getReviews: async (businessId?: number) => {
    const params = businessId ? { businessId } : {};
    const response = await api.get("/reviews", { params });
    return response.data;
  },

  /**
   * Delete a review.
   */
  deleteReview: async (id: number) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  },
};
