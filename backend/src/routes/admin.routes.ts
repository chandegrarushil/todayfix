/**
 * Admin Routes
 * Protected endpoints restricted to administrators for site moderation and stats.
 */

import { Router } from "express";
import {
  getDashboardStats,
  getUsers,
  changeUserStatus,
  deleteUser,
} from "../controllers/admin.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Apply Admin gatekeeping middleware globally to all routes in this router file
router.use(authenticate as any, isAdmin as any);

router.get("/dashboard-stats", getDashboardStats as any);
router.get("/users", getUsers as any);
router.put("/users/:id/status", changeUserStatus as any);
router.delete("/users/:id", deleteUser as any);

export default router;
