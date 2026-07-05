/**
 * Area Routes
 * Maps URL paths to area controllers.
 */

import { Router } from "express";
import { getAreas, createArea, updateArea, deleteArea } from "../controllers/area.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public routes
router.get("/", getAreas as any);

// Admin-only CRUD routes
router.post("/", authenticate as any, isAdmin as any, createArea as any);
router.put("/:id", authenticate as any, isAdmin as any, updateArea as any);
router.delete("/:id", authenticate as any, isAdmin as any, deleteArea as any);

export default router;
