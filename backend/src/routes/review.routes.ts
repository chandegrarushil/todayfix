/**
 * Review Routes
 * Maps URL paths to review management controllers.
 */

import { Router } from "express";
import { createReview, getReviews, deleteReview } from "../controllers/review.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// Public route to view reviews
router.get("/", getReviews as any);

// Protected routes (Require login)
router.post("/", authenticate as any, createReview as any);
router.delete("/:id", authenticate as any, deleteReview as any);

export default router;
