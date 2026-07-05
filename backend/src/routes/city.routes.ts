/**
 * City Routes
 * Maps URL paths to city controllers.
 */

import { Router } from "express";
import { getCities, createCity, updateCity, deleteCity } from "../controllers/city.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public routes
router.get("/", getCities as any);

// Admin-only CRUD routes
router.post("/", authenticate as any, isAdmin as any, createCity as any);
router.put("/:id", authenticate as any, isAdmin as any, updateCity as any);
router.delete("/:id", authenticate as any, isAdmin as any, deleteCity as any);

export default router;
