/**
 * Review Controller
 * Handles submitting star reviews on businesses, list queries, and admin review deletes.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";

/**
 * Submit a rating and review for a business
 * POST /api/reviews
 */
export const createReview = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { rating, comment, businessId } = req.body;

    if (!rating || !comment || !businessId) {
      res.status(400).json({ success: false, message: "Rating and comment are required." });
      return;
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      res.status(400).json({ success: false, message: "Rating must be between 1 and 5 stars." });
      return;
    }

    // Verify business exists and is APPROVED
    const business = await prisma.business.findUnique({
      where: { id: Number(businessId) },
    });

    if (!business || business.status !== "APPROVED") {
      res.status(404).json({ success: false, message: "Business not found or is pending approval." });
      return;
    }

    // Prevent owners from reviewing their own business
    if (business.userId === req.user.id) {
      res.status(400).json({ success: false, message: "You cannot write a review for your own business." });
      return;
    }

    // Check if user already reviewed this business
    const existingReview = await prisma.review.findFirst({
      where: {
        businessId: Number(businessId),
        userId: req.user.id,
      },
    });

    if (existingReview) {
      res.status(400).json({ success: false, message: "You have already reviewed this business listing." });
      return;
    }

    const review = await prisma.review.create({
      data: {
        rating: numericRating,
        comment,
        businessId: Number(businessId),
        userId: req.user.id,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: "Review posted successfully.",
      data: review,
    });
  } catch (error) {
    console.error("Create Review Error:", error);
    res.status(500).json({ success: false, message: "Failed to post review." });
  }
};

/**
 * Get all reviews (ADMIN gets all, public gets reviews for a businessId)
 * GET /api/reviews
 */
export const getReviews = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { businessId } = req.query;

    const where: any = {};
    if (businessId) {
      where.businessId = Number(businessId);
    }

    const reviews = await prisma.review.findMany({
      where,
      include: {
        user: { select: { id: true, name: true } },
        business: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error("Get Reviews Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch reviews." });
  }
};

/**
 * Delete a review (ADMIN ONLY or Author ONLY)
 * DELETE /api/reviews/:id
 */
export const deleteReview = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { id } = req.params;

    const review = await prisma.review.findUnique({ where: { id: Number(id) } });
    if (!review) {
      res.status(404).json({ success: false, message: "Review not found." });
      return;
    }

    // Allow delete by Admin or the review author
    if (req.user.role !== "ADMIN" && review.userId !== req.user.id) {
      res.status(403).json({ success: false, message: "Access denied. Action not authorized." });
      return;
    }

    await prisma.review.delete({ where: { id: Number(id) } });

    res.status(200).json({ success: true, message: "Review deleted successfully." });
  } catch (error) {
    console.error("Delete Review Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete review." });
  }
};
