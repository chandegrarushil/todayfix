/**
 * Contact Lead Routes
 * Maps URL paths to visitor contact form submission and admin lead management.
 */

import { Router } from "express";
import {
  createContactLead,
  getContactLeads,
  updateLeadStatus,
  deleteLead,
} from "../controllers/contact.controller";
import { authenticate, isAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public route to submit contact ticket
router.post("/", createContactLead as any);

// Protected routes restricted to admin
router.get("/", authenticate as any, isAdmin as any, getContactLeads as any);
router.put("/:id/status", authenticate as any, isAdmin as any, updateLeadStatus as any);
router.delete("/:id", authenticate as any, isAdmin as any, deleteLead as any);

export default router;
