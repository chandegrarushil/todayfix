/**
 * Category Routes
 * Maps URL paths to business category controllers.
 */

import { Router } from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public routes
router.get("/", getCategories as any);

// Admin-only CRUD routes
router.post("/", authenticate as any, isAdmin as any, createCategory as any);
router.put("/:id", authenticate as any, isAdmin as any, updateCategory as any);
router.delete("/:id", authenticate as any, isAdmin as any, deleteCategory as any);

export default router;
