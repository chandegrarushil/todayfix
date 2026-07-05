/**
 * Enquiry Routes
 * Maps URL paths to customer enquiry controllers.
 */

import { Router } from "express";
import { createEnquiry, getEnquiries, deleteEnquiry } from "../controllers/enquiry.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { verifyToken } from "../utils/jwt";
import prisma from "../config/db";

const router = Router();

// Inline middleware to check auth OPTIONALLY on enquiry submissions.
// If a token is sent, we decode it. If not, we let the guest enquiry proceed.
const optionalAuthenticate = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = verifyToken(token);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, role: true, name: true, status: true },
      });
      if (user && user.status === "ACTIVE") {
        req.user = user;
      }
    }
  } catch (err) {
    // Ignore invalid tokens and treat as guest submission
  }
  next();
};

// Submission (Public, optionally logged-in)
router.post("/", optionalAuthenticate, createEnquiry as any);

// Listing and deleting (Protected)
router.get("/", authenticate as any, getEnquiries as any);
router.delete("/:id", authenticate as any, deleteEnquiry as any);

export default router;
