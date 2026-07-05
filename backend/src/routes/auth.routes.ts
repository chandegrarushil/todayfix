/**
 * Authentication Routes
 * Maps URL paths to authentication controllers.
 */

import { Router } from "express";
import { register, login, logout, getProfile, updateProfile } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// Protected routes (Require login)
router.get("/profile", authenticate as any, getProfile as any);
router.put("/profile", authenticate as any, upload.single("photo"), updateProfile as any);

export default router;
