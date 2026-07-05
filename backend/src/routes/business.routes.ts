/**
 * Business Routes
 * Maps URL paths to business management controllers.
 */

import { Router } from "express";
import {
  getBusinesses,
  getBusinessById,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  approveBusiness,
} from "../controllers/business.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";

const router = Router();

// Public routes
router.get("/", getBusinesses as any);
router.get("/:id", getBusinessById as any);

// Protected routes (Require authentication)
// Accepts multipart/form-data for Logo (single file) and Gallery (multiple files)
const uploadFields = upload.fields([
  { name: "logo", maxCount: 1 },
  { name: "gallery", maxCount: 10 },
]);

router.post("/", authenticate as any, uploadFields, createBusiness as any);
router.put("/:id", authenticate as any, uploadFields, updateBusiness as any);
router.delete("/:id", authenticate as any, deleteBusiness as any);

// Admin-only listing approval
router.put("/:id/approve", authenticate as any, isAdmin as any, approveBusiness as any);

export default router;
